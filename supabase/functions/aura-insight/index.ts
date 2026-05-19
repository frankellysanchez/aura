// Supabase Edge Function — aura-insight
// Generates a single short Spanish observation for the Progress tab, based
// on the user's recent activity. Cached for 24h in miterapia.aura_insights
// so opening the screen repeatedly doesn't burn Claude tokens.
//
// Deploy:  npx supabase functions deploy aura-insight --project-ref vzhyjrhytositmixvqww
// Secrets: ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

// @ts-expect-error — Deno std imports resolve at deploy time
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
// @ts-expect-error — supabase-js resolves at deploy time
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const CACHE_TTL_HOURS = 24;
const MOOD_LOOKBACK_DAYS = 14;
const SD_TZ = 'America/Santo_Domingo';
// Rate limit: 5 requests / 60s per user. Client already caches for an
// hour so any burst above this is abuse or a runaway effect loop.
const RATE_WINDOW_SECONDS = 60;
const RATE_MAX_REQUESTS = 5;
const RATE_ENDPOINT = 'insight';

// Free users get N insight generations per calendar month. The 24h cache
// means a free user hitting the tab daily only triggers one real Claude
// call per day, so 3/month ≈ once every 10 days — enough to feel the
// feature, scarce enough to justify the upgrade.
const FREE_MONTHLY_QUOTA = 3;

function corsHeaders(origin?: string) {
  return {
    'Access-Control-Allow-Origin': origin ?? '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  };
}

function json(body: unknown, status = 200, origin?: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
  });
}

function sdDayKey(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SD_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

function countStreak(moodKeys: Set<string>): number {
  const todayIso = new Date().toISOString();
  let cursor = sdDayKey(todayIso);
  if (!moodKeys.has(cursor)) {
    // Allow streak to hold if today has no check-in yet
    const d = new Date(cursor);
    d.setUTCDate(d.getUTCDate() - 1);
    cursor = d.toISOString().slice(0, 10);
  }
  let streak = 0;
  while (moodKeys.has(cursor)) {
    streak += 1;
    const d = new Date(cursor);
    d.setUTCDate(d.getUTCDate() - 1);
    cursor = d.toISOString().slice(0, 10);
  }
  return streak;
}

type Stats = {
  streakDays: number;
  moodCount14d: number;
  moodAvg7d: number;        // 0 if none
  moodAvgPrev7d: number;    // 0 if none
  topEmotions: string[];
  topFactors: string[];
  exercisesTotal: number;
  journalTotal: number;
  messagesTotal: number;
};

function buildPrompt(stats: Stats, name: string | null): string {
  const hasData =
    stats.moodCount14d > 0 ||
    stats.exercisesTotal > 0 ||
    stats.journalTotal > 0 ||
    stats.messagesTotal > 0;

  const nameLine = name ? `El nombre de la persona es ${name}.` : '';

  const dataLines = hasData
    ? [
        `- Racha actual: ${stats.streakDays} días`,
        `- Check-ins en los últimos 14 días: ${stats.moodCount14d}`,
        `- Mood promedio últimos 7 días: ${stats.moodAvg7d.toFixed(1)}/5 (semana anterior: ${stats.moodAvgPrev7d.toFixed(1)}/5)`,
        `- Emociones más frecuentes: ${stats.topEmotions.join(', ') || '—'}`,
        `- Factores más frecuentes: ${stats.topFactors.join(', ') || '—'}`,
        `- Ejercicios completados (total): ${stats.exercisesTotal}`,
        `- Entradas de diario (total): ${stats.journalTotal}`,
        `- Mensajes a Aura (total): ${stats.messagesTotal}`,
      ].join('\n')
    : 'La persona todavía no tiene actividad registrada.';

  return `Eres Aura, acompañante conversacional de la app MiTerapia.
${nameLine}

Genera UNA observación breve y cálida para la pantalla de Progreso,
basada en estos datos:

${dataLines}

Reglas:
- Máximo 2 oraciones en español.
- Sin markdown, sin bullets, sin emojis, sin comillas.
- Nombra un patrón concreto si lo ves (mejora/baja de mood, racha,
  ejercicio favorito). Evita frases genéricas tipo "sigue así".
- Si no hay datos suficientes, invita con calma a empezar con un
  primer check-in o un ejercicio corto.
- Tono presente y cercano, como una amiga cuidadosa.
- No menciones los números exactos en la respuesta.
- Habla en segunda persona (tú).`;
}

serve(async (req: Request) => {
  const origin = req.headers.get('origin') ?? undefined;
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders(origin) });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, origin);

  // --- Auth -------------------------------------------------------------
  const authHeader = req.headers.get('authorization') ?? '';
  const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!jwt) return json({ error: 'missing_token' }, 401, origin);

  // @ts-expect-error — Deno global at deploy time
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  // @ts-expect-error — Deno global at deploy time
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  // @ts-expect-error — Deno global at deploy time
  const ANTHROPIC_KEY = Deno.env.get('ANTHROPIC_API_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE || !ANTHROPIC_KEY) {
    return json({ error: 'server_misconfigured' }, 500, origin);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
  const { data: authData, error: authErr } = await admin.auth.getUser(jwt);
  if (authErr || !authData?.user) return json({ error: 'invalid_token' }, 401, origin);
  const user = authData.user;

  // --- Rate limit -------------------------------------------------------
  {
    const { data: rl } = await admin
      .schema('miterapia')
      .from('aura_rate_limits')
      .select('request_count, window_start')
      .eq('user_id', user.id)
      .eq('endpoint', RATE_ENDPOINT)
      .maybeSingle();

    const now = Date.now();
    let count = rl?.request_count ?? 0;
    let windowStart = rl ? new Date(rl.window_start).getTime() : now;

    if (now - windowStart > RATE_WINDOW_SECONDS * 1000) {
      count = 0;
      windowStart = now;
    }
    count += 1;
    if (count > RATE_MAX_REQUESTS) {
      return json(
        { error: 'rate_limited', retryAfterSeconds: RATE_WINDOW_SECONDS },
        429,
        origin
      );
    }

    await admin
      .schema('miterapia')
      .from('aura_rate_limits')
      .upsert(
        {
          user_id: user.id,
          endpoint: RATE_ENDPOINT,
          window_start: new Date(windowStart).toISOString(),
          request_count: count,
        },
        { onConflict: 'user_id,endpoint' }
      );
  }

  // --- Cache hit? -------------------------------------------------------
  // Serve cached insight before the plan / quota check: returning a
  // cached row doesn't call Claude and costs us nothing, so there's no
  // reason to gate it. The quota only protects fresh generations.
  const { data: cached } = await admin
    .schema('miterapia')
    .from('aura_insights')
    .select('content, generated_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (cached) {
    const ageHours =
      (Date.now() - new Date(cached.generated_at).getTime()) / (1000 * 60 * 60);
    if (ageHours < CACHE_TTL_HOURS) {
      return json({ content: cached.content, cached: true }, 200, origin);
    }
  }

  // --- Plan gate for fresh generation ----------------------------------
  // Past this point we're about to call Claude. Enforce the monthly
  // quota for free users. Plus skips the check.
  const { data: planRow } = await admin
    .schema('miterapia')
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .maybeSingle();

  const isPlus = planRow?.plan === 'plus' || planRow?.plan === 'pro';
  const periodStart = new Date(
    Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)
  )
    .toISOString()
    .slice(0, 10);

  if (!isPlus) {
    const { data: usage } = await admin
      .schema('miterapia')
      .from('aura_usage_monthly')
      .select('request_count')
      .eq('user_id', user.id)
      .eq('endpoint', RATE_ENDPOINT)
      .eq('period_start', periodStart)
      .maybeSingle();

    const used = usage?.request_count ?? 0;
    if (used >= FREE_MONTHLY_QUOTA) {
      // Return the stale cached insight if we have one, so the UI still
      // shows something instead of an error. Client can decide whether
      // to nudge toward the paywall.
      if (cached) {
        return json(
          { content: cached.content, cached: true, quotaExceeded: true },
          200,
          origin
        );
      }
      return json(
        {
          error: 'quota_exceeded',
          quota: FREE_MONTHLY_QUOTA,
          used,
          resetsOn: periodStart,
        },
        402,
        origin
      );
    }
  }

  // --- Gather stats -----------------------------------------------------
  const lookbackIso = new Date(
    Date.now() - MOOD_LOOKBACK_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const [moodRes, exRes, journalRes, msgRes, profileRes] = await Promise.all([
    admin
      .schema('miterapia')
      .from('mood_checkins')
      .select('value, emotions, factors, created_at')
      .eq('user_id', user.id)
      .gte('created_at', lookbackIso)
      .order('created_at', { ascending: false }),
    admin
      .schema('miterapia')
      .from('exercise_sessions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),
    admin
      .schema('miterapia')
      .from('journal_entries')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .is('deleted_at', null),
    admin
      .schema('miterapia')
      .from('messages')
      .select('id, conversation_id, role, conversations!inner(user_id)', {
        count: 'exact',
        head: true,
      })
      .eq('role', 'user')
      .eq('conversations.user_id', user.id),
    admin
      .schema('miterapia')
      .from('profiles')
      .select('name')
      .eq('id', user.id)
      .maybeSingle(),
  ]);

  const moods = (moodRes.data ?? []) as {
    value: number;
    emotions: string[];
    factors: string[];
    created_at: string;
  }[];

  const nowMs = Date.now();
  const week1Cutoff = nowMs - 7 * 24 * 60 * 60 * 1000;
  const week2Cutoff = nowMs - 14 * 24 * 60 * 60 * 1000;
  const mood7 = moods.filter((m) => new Date(m.created_at).getTime() >= week1Cutoff);
  const moodPrev7 = moods.filter((m) => {
    const t = new Date(m.created_at).getTime();
    return t < week1Cutoff && t >= week2Cutoff;
  });
  const avg = (arr: { value: number }[]) =>
    arr.length ? arr.reduce((a, b) => a + b.value, 0) / arr.length : 0;

  const countMap = (key: 'emotions' | 'factors'): string[] => {
    const counts: Record<string, number> = {};
    for (const m of moods) {
      for (const tag of m[key] ?? []) counts[tag] = (counts[tag] ?? 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([t]) => t);
  };

  const checkinDays = new Set(moods.map((m) => sdDayKey(m.created_at)));

  const stats: Stats = {
    streakDays: countStreak(checkinDays),
    moodCount14d: moods.length,
    moodAvg7d: avg(mood7),
    moodAvgPrev7d: avg(moodPrev7),
    topEmotions: countMap('emotions'),
    topFactors: countMap('factors'),
    exercisesTotal: exRes.count ?? 0,
    journalTotal: journalRes.count ?? 0,
    messagesTotal: msgRes.count ?? 0,
  };

  // --- Call Claude ------------------------------------------------------
  const prompt = buildPrompt(stats, profileRes.data?.name ?? null);
  const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': ANTHROPIC_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 220,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!claudeRes.ok) {
    const body = await claudeRes.text();
    console.error('claude insight failed', claudeRes.status, body);
    // Graceful fallback: return a generic message, don't cache it
    return json(
      {
        content:
          'Cada paso cuenta. Cuando puedas, tómate un minuto para un check-in o un ejercicio corto.',
        cached: false,
      },
      200,
      origin
    );
  }

  const payload = (await claudeRes.json()) as {
    content?: { type: string; text?: string }[];
  };
  const raw =
    payload.content?.find((b) => b.type === 'text')?.text?.trim() ??
    'Hoy es un buen día para empezar con un pequeño paso.';

  // Strip stray quotes / markdown Claude sometimes sneaks in
  const clean = raw
    .replace(/^[""'"]|[""'"]$/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();

  await admin
    .schema('miterapia')
    .from('aura_insights')
    .upsert(
      {
        user_id: user.id,
        content: clean,
        generated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );

  // --- Count against monthly quota (after successful Claude call) ----
  await admin.rpc('miterapia_bump_usage_monthly', {
    p_user_id: user.id,
    p_endpoint: RATE_ENDPOINT,
    p_period_start: periodStart,
  });

  return json({ content: clean, cached: false }, 200, origin);
});
