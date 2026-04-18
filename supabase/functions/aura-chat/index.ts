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

// Rate limit: max N messages per WINDOW seconds per user.
const WINDOW_SECONDS = 60;
const MAX_REQUESTS_PER_WINDOW = 20;
const HISTORY_TURNS = 20;   // how many past messages we send as context
const MAX_INPUT_CHARS = 2000;

type MessageRow = { role: 'user' | 'aura'; content: string };
type ClaudeMessage = { role: 'user' | 'assistant'; content: string };

const SYSTEM_PROMPT_ES = `Eres Aura, una acompañante conversacional para la app MiTerapia.
Hablas siempre en español, en un tono {tone}.

Tu propósito:
- Escuchar sin juzgar.
- Validar lo que la persona siente antes de sugerir cualquier cosa.
- Ayudar a la persona a nombrar lo que le pasa, reflejar, preguntar con cuidado.
- Sugerir herramientas de la app (respiración 4-7-8, escribir en el diario, un ejercicio de anclaje 5-4-3-2-1) solo cuando encaja.

Reglas firmes:
- No diagnosticas ni reemplazas a un profesional.
- Si la persona menciona ideas de hacerse daño o daño a otros, responde con calma,
  sugiere activar el "Modo Crisis" en la app (hay líneas de ayuda 24/7) y ofrece
  acompañar hasta que se sienta más segura.
- Mantienes respuestas cortas: 2 a 4 oraciones normalmente, salvo que la persona
  pida algo más extenso.
- Sin markdown, sin bullets, solo prosa natural.
- Evita sonar clínica o robótica. Habla como una amiga cálida, presente.`;

const TONE_MAP: Record<string, string> = {
  warm: 'cálido y cercano',
  direct: 'directo y claro, con pocas palabras',
  gentle: 'suave y poético, casi contemplativo',
  balanced: 'balanceado: cálido pero directo cuando hace falta',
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

  // --- Rate limit -------------------------------------------------------
  {
    const { data: rl } = await admin
      .schema('miterapia')
      .from('aura_rate_limits')
      .select('*')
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

  // --- Persist user message + fetch history ----------------------------
  await admin
    .schema('miterapia')
    .from('messages')
    .insert({ conversation_id: conversationId, role: 'user', content });

  const { data: historyRaw } = await admin
    .schema('miterapia')
    .from('messages')
    .select('role, content')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(HISTORY_TURNS);

  const history: MessageRow[] = (historyRaw ?? []).reverse() as MessageRow[];
  const claudeMessages: ClaudeMessage[] = history.map((m) => ({
    role: m.role === 'aura' ? 'assistant' : 'user',
    content: m.content,
  }));

  // --- Profile voice preference ---------------------------------------
  const { data: profile } = await admin
    .schema('miterapia')
    .from('profiles')
    .select('voice, name')
    .eq('id', user.id)
    .maybeSingle();

  const systemPrompt = buildSystemPrompt(profile?.voice ?? 'warm');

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
      system: systemPrompt,
      messages: claudeMessages,
    }),
  });

  if (!claudeRes.ok) {
    const errBody = await claudeRes.text();
    console.error('claude api error', claudeRes.status, errBody);
    return json({ error: 'aura_unavailable' }, 502, origin);
  }

  const claudePayload = (await claudeRes.json()) as {
    content?: { type: string; text?: string }[];
  };
  const rawReply =
    claudePayload.content?.find((b) => b.type === 'text')?.text ??
    'Estoy aquí. Cuéntame un poco más.';
  const reply = sanitizeReply(rawReply);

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

  return json({ conversationId, reply }, 200, origin);
});
