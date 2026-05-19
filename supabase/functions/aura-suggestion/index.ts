// Supabase Edge Function — aura-suggestion
// Picks ONE exercise to surface on the Home "Sugerido para ti" card,
// based on the user's recent mood signals, activity and voice preference.
// Returns structured JSON: { slug, title, reason }.
//
// No server-side cache — the client caches via React Query for 6h. That
// keeps costs predictable without drift across renders.
//
// Deploy: npx supabase functions deploy aura-suggestion --project-ref vzhyjrhytositmixvqww

// @ts-expect-error — Deno std
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
// @ts-expect-error — supabase-js
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const MOOD_LOOKBACK_DAYS = 14;
// Rate limit: 5 requests / 60s per user. Client caches for 6h so
// anything above this is a runaway or manual probe.
const RATE_WINDOW_SECONDS = 60;
const RATE_MAX_REQUESTS = 5;
const RATE_ENDPOINT = 'suggestion';
const FREE_MONTHLY_QUOTA = 30;

// Slugs must match app/(tabs)/practice.tsx and app/exercise/[id].tsx.
// `plus: true` exercises are filtered out for free users so we never
// suggest something they'd hit a paywall on.
type ExerciseRef = {
  slug: string;
  title: string;
  cat: string;
  mins: number;
  plus?: boolean;
};
const EXERCISES: ExerciseRef[] = [
  // Free
  { slug: '4-7-8', title: 'Respiración 4-7-8', cat: 'Respiración · Ansiedad', mins: 5 },
  { slug: 'body-scan', title: 'Body Scan', cat: 'Meditación · Presencia', mins: 12 },
  { slug: 'gratitude', title: 'Gratitud diaria', cat: 'Journaling', mins: 8 },
  { slug: 'cbt-thoughts', title: 'Pensamientos negativos', cat: 'CBT · Reestructuración', mins: 15 },
  { slug: 'sleep-relax', title: 'Relajación para dormir', cat: 'Sueño · Descanso', mins: 18 },
  { slug: '5-4-3-2-1', title: 'Anclaje 5-4-3-2-1', cat: 'Ansiedad · Presente', mins: 4 },
  { slug: 'safe-place', title: 'Lugar seguro', cat: 'Visualización · Calma', mins: 10 },
  { slug: 'rain-emotions', title: 'RAIN — emociones difíciles', cat: 'CBT · Aceptación', mins: 10 },
  // Plus
  { slug: 'coherence', title: 'Coherencia cardíaca', cat: 'Respiración · Avanzada', mins: 15, plus: true },
  { slug: 'self-compassion', title: 'Compasión hacia ti', cat: 'Meditación · Compasión', mins: 18, plus: true },
  { slug: 'socratic', title: 'Diálogo socrático', cat: 'CBT · Avanzado', mins: 20, plus: true },
  { slug: 'best-self', title: 'Mejor versión de ti', cat: 'Visualización · Identidad', mins: 15, plus: true },
];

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

serve(async (req: Request) => {
  const origin = req.headers.get('origin') ?? undefined;
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders(origin) });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, origin);

  const authHeader = req.headers.get('authorization') ?? '';
  const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!jwt) return json({ error: 'missing_token' }, 401, origin);

  // @ts-expect-error — Deno
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  // @ts-expect-error — Deno
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  // @ts-expect-error — Deno
  const ANTHROPIC_KEY = Deno.env.get('ANTHROPIC_API_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE || !ANTHROPIC_KEY) {
    return json({ error: 'server_misconfigured' }, 500, origin);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
  const { data: authData, error: authErr } = await admin.auth.getUser(jwt);
  if (authErr || !authData?.user) return json({ error: 'invalid_token' }, 401, origin);
  const user = authData.user;

  const periodStart = new Date(
    Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)
  )
    .toISOString()
    .slice(0, 10);

  const { data: planRow } = await admin
    .schema('miterapia')
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .maybeSingle();
  const isPlus = planRow?.plan === 'plus' || planRow?.plan === 'pro';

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
      return json(
        {
          slug: '4-7-8',
          title: 'RespiraciÃ³n 4-7-8',
          category: 'RespiraciÃ³n Â· Ansiedad',
          minutes: 5,
          reason: 'Una sugerencia simple mientras se renueva tu cuota mensual.',
          quotaExceeded: true,
        },
        200,
        origin
      );
    }
  }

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

  // --- Gather recent signals -------------------------------------------
  const lookbackIso = new Date(
    Date.now() - MOOD_LOOKBACK_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const [moodRes, exRes, profileRes] = await Promise.all([
    admin
      .schema('miterapia')
      .from('mood_checkins')
      .select('value, emotions, factors, created_at')
      .eq('user_id', user.id)
      .gte('created_at', lookbackIso)
      .order('created_at', { ascending: false })
      .limit(20),
    admin
      .schema('miterapia')
      .from('exercise_sessions')
      .select('exercise_id, completed_at')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false })
      .limit(10),
    admin
      .schema('miterapia')
      .from('profiles')
      .select('voice, onboarding_data, reminder_hour')
      .eq('id', user.id)
      .maybeSingle(),
  ]);

  const moods = (moodRes.data ?? []) as {
    value: number;
    emotions: string[];
    factors: string[];
    created_at: string;
  }[];
  const exercises = (exRes.data ?? []) as {
    exercise_id: string;
    completed_at: string;
  }[];
  const profile = profileRes.data as {
    voice?: string;
    onboarding_data?: {
      mood?: string;
      reasons?: string[];
      preferred_time?: string;
    } | null;
    reminder_hour?: number;
  } | null;

  const avgMood =
    moods.length > 0 ? moods.reduce((a, b) => a + b.value, 0) / moods.length : 0;
  const emotions = Array.from(
    new Set(moods.flatMap((m) => m.emotions ?? []))
  ).slice(0, 6);
  const factors = Array.from(
    new Set(moods.flatMap((m) => m.factors ?? []))
  ).slice(0, 6);
  const recentExerciseSlugs = Array.from(
    new Set(exercises.map((e) => e.exercise_id))
  );

  // Current hour in Santo Domingo — lets Claude favour sleep-relax at
  // night and lighter exercises during the day.
  const sdHour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Santo_Domingo',
      hour: '2-digit',
      hour12: false,
    }).format(new Date())
  );

  // Free users only see free exercises. Plus users see everything.
  const availableExercises = isPlus ? EXERCISES : EXERCISES.filter((e) => !e.plus);

  const prompt = `Eres Aura, acompañante conversacional de la app MiTerapia.
Recomienda UN ejercicio para la pantalla de inicio en base a los datos
de la persona.

Ejercicios disponibles (usa el slug exacto):
${availableExercises.map((e) => `- ${e.slug}: ${e.title} (${e.cat}, ${e.mins} min)`).join('\n')}

Datos del usuario (últimos 14 días):
- Mood promedio: ${avgMood > 0 ? avgMood.toFixed(1) + '/5' : 'sin datos'}
- Check-ins registrados: ${moods.length}
- Emociones frecuentes: ${emotions.join(', ') || '—'}
- Factores frecuentes: ${factors.join(', ') || '—'}
- Ejercicios hechos recientemente: ${recentExerciseSlugs.join(', ') || 'ninguno'}
- Voz preferida de Aura: ${profile?.voice ?? 'warm'}
- Hora local (Santo Domingo, 24h): ${sdHour}
- Razones de onboarding: ${profile?.onboarding_data?.reasons?.join(', ') ?? '—'}

Criterios:
- Si el mood está bajo (< 3) y hay emociones como "ansiosa" o "abrumada",
  prioriza 4-7-8 o 5-4-3-2-1.
- Si son más de las 21h (noche), prefiere sleep-relax.
- Si la persona ha hecho el mismo ejercicio varias veces seguidas,
  recomienda algo distinto para variar.
- Si no hay check-ins aún, empieza con 4-7-8 o gratitude (entrada suave).
- Evita cbt-thoughts si la persona se ve agotada (mood < 2); requiere
  esfuerzo cognitivo.

Responde SOLO con un objeto JSON válido, sin markdown, sin texto extra:
{"slug": "uno-de-los-slugs-anteriores", "reason": "una frase corta (máx 90 caracteres) en español de por qué se lo recomiendas"}`;

  const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': ANTHROPIC_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 150,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!claudeRes.ok) {
    console.error('claude suggestion failed', claudeRes.status);
    // Graceful fallback: a sensible default
    return json(
      { slug: '4-7-8', reason: 'Una respiración corta para empezar el día con calma.' },
      200,
      origin
    );
  }

  const payload = (await claudeRes.json()) as {
    content?: { type: string; text?: string }[];
  };
  const raw =
    payload.content?.find((b) => b.type === 'text')?.text?.trim() ?? '';

  // Claude sometimes wraps JSON in ```json … ``` — strip it.
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  let parsed: { slug?: string; reason?: string } = {};
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    parsed = {};
  }

  const validSlugs = new Set(availableExercises.map((e) => e.slug));
  const slug =
    parsed.slug && validSlugs.has(parsed.slug) ? parsed.slug : '4-7-8';
  const match = availableExercises.find((e) => e.slug === slug) ?? EXERCISES[0];
  const reason =
    (parsed.reason && parsed.reason.slice(0, 120)) ??
    'Algo suave para este momento.';

  await admin.rpc('miterapia_bump_usage_monthly', {
    p_user_id: user.id,
    p_endpoint: RATE_ENDPOINT,
    p_period_start: periodStart,
  });

  return json(
    {
      slug,
      title: match.title,
      category: match.cat,
      minutes: match.mins,
      reason,
    },
    200,
    origin
  );
});
