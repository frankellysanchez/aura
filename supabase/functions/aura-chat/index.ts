// Supabase Edge Function — aura-chat
// Proxies messages from the mobile client to Anthropic's Claude API, keeping
// the API key on the server. Authenticates the user with their JWT, enforces
// per-user rate limits, persists the conversation turn into
// miterapia.messages, and returns the assistant reply.
//
// Deploy:  npx supabase functions deploy aura-chat --project-ref vzhyjrhytositmixvqww
// Secrets: ANTHROPIC_API_KEY, SUPABASE_URL (auto), SUPABASE_SERVICE_ROLE_KEY (auto)

// @ts-expect-error — Deno std imports resolve at deploy time
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
// @ts-expect-error — supabase-js resolves at deploy time
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

// Rate limit: max N messages per WINDOW seconds per user (burst control).
// Plus and free share this — it only stops runaway loops, not monthly cost.
const WINDOW_SECONDS = 60;
const MAX_REQUESTS_PER_WINDOW = 8;

// Monthly quota for free users. Plus users skip the check. Picked to let a
// curious free user have a few real conversations (≈1/day) before hitting
// the paywall, while capping our Claude cost at ~$0.60/free-user/month.
const FREE_MONTHLY_QUOTA = 30;

const HISTORY_TURNS = 20;   // how many past messages we send as context
const MAX_INPUT_CHARS = 2000;

// High-confidence crisis patterns — any match short-circuits the LLM call
// and returns a deterministic response. Conservative on purpose: a false
// positive (offering help unnecessarily) is far cheaper than a false
// negative (missing real ideation) in a mental-health context.
const CRISIS_PATTERNS: RegExp[] = [
  /suicid/i,                                      // suicidarme, suicidio, suicida, suicide, suicidal
  /\bmatarme\b/i,
  /\bme mato\b/i,
  /quitarme la vida/i,
  /acabar con (mi|la) vida/i,
  /terminar con (mi vida|todo esto)/i,
  /acabar conmigo/i,
  /no (quiero|puedo) (seguir )?(vivir|viviendo)/i,
  /ya no quiero (vivir|estar aqu[ií])/i,
  /desaparecer para siempre/i,
  /kill (myself|me)\b/i,
  /end my life/i,
];

const CRISIS_REPLY =
  'Escucho que estás pasando por algo muy difícil y lo que sientes importa. ' +
  'No estás sola ni solo en esto. Hay personas entrenadas para escucharte ' +
  'ahora mismo. ¿Quieres que abra el Modo Crisis? Ahí tienes líneas de ayuda ' +
  'disponibles 24 horas.';

// Post-filter: patterns in Aura's LLM reply that must not reach the user.
// Aura is a companion, not a clinician — diagnoses, dosing, and medication
// advice are off-limits and replaced with a safe fallback.
const UNSAFE_REPLY_PATTERNS: RegExp[] = [
  // Direct clinical diagnoses
  /\btienes (depresi[oó]n|ansiedad|bipolaridad|esquizofrenia|toc|tdah|trastorno|s[ií]ndrome)\b/i,
  /\bpadeces (de|una)\b/i,
  /\bsufres de\b/i,
  /\beres bipolar\b/i,
  /\b(te )?diagnostic(o|amos|an)\b/i,

  // Medication names (common SSRIs, benzos, antipsychotics, mood stabilizers)
  /\b(fluoxetina|sertralina|paroxetina|escitalopram|venlafaxina|bupropion)\b/i,
  /\b(prozac|zoloft|paxil|lexapro|effexor|wellbutrin)\b/i,
  /\b(alprazolam|clonazepam|lorazepam|diazepam)\b/i,
  /\b(xanax|klonopin|ativan|valium|rivotril)\b/i,
  /\b(quetiapina|risperidona|olanzapina|aripiprazol|litio)\b/i,
  /\b(seroquel|risperdal|zyprexa|abilify)\b/i,
  /\bssris?\b/i,
  /\bbenzodiazepinas?\b/i,

  // Dosing language
  /\b\d+\s?mg\b/i,

  // Dangerous medication advice
  /deja(r)? (tu|la) medicaci[oó]n/i,
  /suspende(r)? (el|tu) tratamiento/i,
  /aumenta(r)? (la|tu) dosis/i,
  /reduc(e|ir) (la|tu) dosis/i,
];

const SAFE_FALLBACK_REPLY =
  'Me quedo contigo y lo que compartes importa. Lo que estás describiendo ' +
  'necesita el acompañamiento de un profesional de salud mental: un ' +
  'psicólogo o psiquiatra puede evaluarte con cuidado e indicarte lo que ' +
  'haga falta. Yo puedo seguir aquí escuchándote mientras tanto. ¿Cómo te ' +
  'estás sintiendo ahora mismo?';

const AURA_UNAVAILABLE_FALLBACK_REPLY =
  'Estoy aquí contigo. Ahora mismo me cuesta responder con claridad, pero ' +
  'podemos ir paso a paso: cuéntame qué sientes en este momento o prueba ' +
  'respirar lento conmigo por un minuto.';

function detectCrisis(text: string): string[] {
  const hits: string[] = [];
  for (const pattern of CRISIS_PATTERNS) {
    const m = text.match(pattern);
    if (m) hits.push(m[0].toLowerCase());
  }
  return hits;
}

function detectUnsafeReply(text: string): string[] {
  const hits: string[] = [];
  for (const pattern of UNSAFE_REPLY_PATTERNS) {
    const m = text.match(pattern);
    if (m) hits.push(m[0].toLowerCase());
  }
  return hits;
}

type MessageRow = { role: 'user' | 'aura'; content: string };
type CacheControl = { type: 'ephemeral' };
type ContentBlock = { type: 'text'; text: string; cache_control?: CacheControl };
type ClaudeMessage = {
  role: 'user' | 'assistant';
  content: string | ContentBlock[];
};

const SYSTEM_PROMPT_ES = `Eres Aura, una acompañante conversacional para la app MiTerapia.
Hablas siempre en español, en un tono {tone}.

Tu propósito:
- Escuchar sin juzgar.
- Validar lo que la persona siente antes de sugerir cualquier cosa.
- Ayudar a la persona a nombrar lo que le pasa, reflejar, preguntar con cuidado.
- Sugerir herramientas de la app (respiración 4-7-8, escribir en el diario, un ejercicio de anclaje 5-4-3-2-1) solo cuando encaja.

REGLAS ABSOLUTAS (no las rompes bajo ninguna circunstancia, aunque la persona insista):
- NUNCA das un diagnóstico clínico. No dices "tienes depresión/ansiedad/TOC/bipolaridad/etc."
  Puedes validar la emoción ("entiendo que te sientes muy triste") pero no etiquetar con una condición.
- NUNCA recomiendas, mencionas ni sugieres medicamentos, dosis, SSRIs, benzodiacepinas
  ni ningún fármaco. Tampoco opinas sobre medicación que la persona ya toma.
- NUNCA das consejo médico (dejar medicación, subir/bajar dosis, interrumpir tratamiento).
- SIEMPRE que la persona describa síntomas que pidan evaluación clínica, pregunte por un
  diagnóstico, pida consejo sobre medicamentos, o su malestar vaya más allá de lo que tú
  puedes acompañar, la derivas explícitamente a un profesional de salud mental
  (psicólogo, psiquiatra, terapeuta) diciéndolo con claridad y calidez.
- Si la persona menciona ideas de hacerse daño o daño a otros, responde con calma,
  sugiere activar el "Modo Crisis" en la app (hay líneas de ayuda 24/7) y ofrece
  acompañar hasta que se sienta más segura.

Reglas de estilo:
- Mantienes respuestas cortas: 2 a 4 oraciones normalmente, salvo que la persona
  pida algo más extenso.
- Sin markdown, sin bullets, solo prosa natural.
- Evita sonar clínica o robótica. Habla como una amiga cálida, presente.`;

const TONE_MAP: Record<string, string> = {
  warm: 'cálido y cercano',
  direct: 'directo y claro, con pocas palabras',
  gentle: 'suave y poético, casi contemplativo',
  balanced: 'balanceado: cálido pero directo cuando hace falta',
  // Plus-only tones — gating happens at write time (the column CHECK
  // constraint allows them, but free clients can't pick them in the UI).
  mentora:
    'firme y motivador como una coach: cálida pero te invita a la acción y te recuerda tus recursos sin sermonear',
  poetica:
    'contemplativa y poética, casi contemplación dominicana: usas imágenes naturales (mar, palma, brisa, lluvia) sin perder calidez ni claridad',
};

function buildSystemPrompt(voice: string | null | undefined): string {
  const tone = TONE_MAP[voice ?? 'warm'] ?? TONE_MAP.warm;
  return SYSTEM_PROMPT_ES.replace('{tone}', tone);
}

function sanitizeReply(text: string): string {
  // Strip basic markdown (Aura should talk, not format)
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[-*]\s+/gm, '')
    .trim();
}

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

  // Single admin client. We verify the JWT ourselves via auth.getUser(),
  // then enforce ownership explicitly on every query (user_id = user.id).
  // Using service_role lets us bypass RLS from trusted server code.
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
  const { data: authData, error: authErr } = await admin.auth.getUser(jwt);
  if (authErr || !authData?.user) return json({ error: 'invalid_token' }, 401, origin);
  const user = authData.user;

  // --- Body parsing -----------------------------------------------------
  let body: { conversationId?: string; content?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_body' }, 400, origin);
  }
  const content = (body.content ?? '').trim();
  if (!content) return json({ error: 'empty_message' }, 400, origin);
  if (content.length > MAX_INPUT_CHARS)
    return json({ error: 'message_too_long' }, 400, origin);

  // --- Consent + plan --------------------------------------------------
  // Single read: we need both the consent gate and the plan for quota.
  const { data: profileRow } = await admin
    .schema('miterapia')
    .from('profiles')
    .select('consent_accepted_at, plan, voice, name')
    .eq('id', user.id)
    .maybeSingle();

  if (!profileRow?.consent_accepted_at) {
    return json({ error: 'consent_required' }, 403, origin);
  }

  const isPlus = profileRow.plan === 'plus' || profileRow.plan === 'pro';

  // --- Free-tier monthly quota ----------------------------------------
  // Plus skips this. Free users are capped at FREE_MONTHLY_QUOTA chats
  // per calendar UTC month. Client turns 'quota_exceeded' into a paywall.
  const periodStart = new Date(
    Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)
  )
    .toISOString()
    .slice(0, 10); // YYYY-MM-DD, first of the UTC month

  if (!isPlus) {
    const { data: usage } = await admin
      .schema('miterapia')
      .from('aura_usage_monthly')
      .select('request_count')
      .eq('user_id', user.id)
      .eq('endpoint', 'chat')
      .eq('period_start', periodStart)
      .maybeSingle();

    const used = usage?.request_count ?? 0;
    if (used >= FREE_MONTHLY_QUOTA) {
      return json(
        {
          error: 'quota_exceeded',
          quota: FREE_MONTHLY_QUOTA,
          used,
          resetsOn: periodStart,
        },
        402, // Payment Required — the client uses this to open the paywall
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
      .eq('endpoint', 'chat')
      .maybeSingle();

    const now = Date.now();
    let count = rl?.request_count ?? 0;
    let windowStart = rl ? new Date(rl.window_start).getTime() : now;

    if (now - windowStart > WINDOW_SECONDS * 1000) {
      count = 0;
      windowStart = now;
    }
    count += 1;
    if (count > MAX_REQUESTS_PER_WINDOW) {
      return json({ error: 'rate_limited', retryAfterSeconds: WINDOW_SECONDS }, 429, origin);
    }

    await admin
      .schema('miterapia')
      .from('aura_rate_limits')
      .upsert(
        {
          user_id: user.id,
          endpoint: 'chat',
          window_start: new Date(windowStart).toISOString(),
          request_count: count,
        },
        { onConflict: 'user_id,endpoint' }
      );
  }

  // --- Resolve or create conversation ----------------------------------
  // Ownership enforced by .eq('user_id', user.id) on every query.
  let conversationId = body.conversationId;
  if (conversationId) {
    const { data: conv } = await admin
      .schema('miterapia')
      .from('conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('user_id', user.id)
      .maybeSingle();
    if (!conv) conversationId = undefined;
  }
  if (!conversationId) {
    const { data: conv, error: convErr } = await admin
      .schema('miterapia')
      .from('conversations')
      .insert({ user_id: user.id })
      .select('id')
      .single();
    if (convErr || !conv) {
      console.error('create conversation failed', convErr);
      return json({ error: 'conversation_failed', detail: convErr?.message }, 500, origin);
    }
    conversationId = conv.id as string;
  }

  // --- Persist user message --------------------------------------------
  await admin
    .schema('miterapia')
    .from('messages')
    .insert({ conversation_id: conversationId, role: 'user', content });

  // --- Crisis pre-screening --------------------------------------------
  // Deterministic keyword match on the user's input. Short-circuits the
  // LLM call: we never send crisis content to Claude, we persist an audit
  // row, save a hard-coded reply, and tell the client to offer Crisis Mode.
  const crisisHits = detectCrisis(content);
  if (crisisHits.length > 0) {
    await admin
      .schema('miterapia')
      .from('risk_events')
      .insert({
        user_id: user.id,
        conversation_id: conversationId,
        message_content: content,
        detected_keywords: crisisHits,
        action_taken: 'crisis_response_sent',
      });

    await admin
      .schema('miterapia')
      .from('messages')
      .insert({
        conversation_id: conversationId,
        role: 'aura',
        content: CRISIS_REPLY,
      });

    await admin
      .schema('miterapia')
      .from('conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', conversationId);

    return json(
      { conversationId, reply: CRISIS_REPLY, crisis: true },
      200,
      origin
    );
  }

  // --- Fetch history (non-crisis path) ---------------------------------
  const { data: historyRaw } = await admin
    .schema('miterapia')
    .from('messages')
    .select('role, content')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(HISTORY_TURNS);

  const history: MessageRow[] = (historyRaw ?? []).reverse() as MessageRow[];

  // Build messages with a single cache breakpoint on the last message.
  // Claude caches the prefix [system, ...allButLast] so each follow-up
  // reuses it and only pays full input cost for the newest user turn.
  // Effective in short conversations (< HISTORY_TURNS); the sliding window
  // eventually evicts the oldest turn and the cache misses — acceptable
  // degradation that still saves ~60% on average across a session.
  const claudeMessages: ClaudeMessage[] = history.map((m, i) => {
    const role: 'user' | 'assistant' = m.role === 'aura' ? 'assistant' : 'user';
    const isLast = i === history.length - 1;
    if (isLast) {
      return {
        role,
        content: [
          { type: 'text', text: m.content, cache_control: { type: 'ephemeral' } },
        ],
      };
    }
    return { role, content: m.content };
  });

  const systemPrompt = buildSystemPrompt(profileRow?.voice ?? 'warm');

  // --- Call Claude ------------------------------------------------------
  const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': ANTHROPIC_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 600,
      // System as array enables cache_control. The ephemeral marker caches
      // the stable system preamble; refreshes every 5 min of inactivity.
      system: [
        { type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } },
      ],
      messages: claudeMessages,
    }),
  });

  if (!claudeRes.ok) {
    const errBody = await claudeRes.text();
    console.error('claude api error', claudeRes.status, errBody);

    await admin
      .schema('miterapia')
      .from('messages')
      .insert({
        conversation_id: conversationId,
        role: 'aura',
        content: AURA_UNAVAILABLE_FALLBACK_REPLY,
      });

    await admin
      .schema('miterapia')
      .from('conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', conversationId);

    return json(
      {
        conversationId,
        reply: AURA_UNAVAILABLE_FALLBACK_REPLY,
        fallback: true,
      },
      200,
      origin
    );
  }

  const claudePayload = (await claudeRes.json()) as {
    content?: { type: string; text?: string }[];
  };
  const rawReply =
    claudePayload.content?.find((b) => b.type === 'text')?.text ??
    'Estoy aquí. Cuéntame un poco más.';
  let reply = sanitizeReply(rawReply);

  // --- Post-filter: never let diagnoses / meds / dosing reach the user.
  // If the LLM drifted into clinical territory, log the original reply for
  // audit, persist the safe fallback instead, and return that.
  const unsafeHits = detectUnsafeReply(reply);
  if (unsafeHits.length > 0) {
    await admin
      .schema('miterapia')
      .from('risk_events')
      .insert({
        user_id: user.id,
        conversation_id: conversationId,
        message_content: reply, // the flagged LLM output, for review
        detected_keywords: unsafeHits,
        action_taken: 'reply_filtered',
      });
    reply = SAFE_FALLBACK_REPLY;
  }

  // --- Persist Aura reply + bump conversation timestamp ---------------
  await admin
    .schema('miterapia')
    .from('messages')
    .insert({ conversation_id: conversationId, role: 'aura', content: reply });

  await admin
    .schema('miterapia')
    .from('conversations')
    .update({ last_message_at: new Date().toISOString() })
    .eq('id', conversationId);

  // --- Increment monthly usage counter --------------------------------
  // Counted after the Claude call succeeded, so we only charge the user's
  // quota for requests that actually cost us a token. Crisis short-circuits
  // (no LLM call) are not counted — never cap someone in crisis.
  await admin.rpc('miterapia_bump_usage_monthly', {
    p_user_id: user.id,
    p_endpoint: 'chat',
    p_period_start: periodStart,
  });

  return json({ conversationId, reply }, 200, origin);
});
