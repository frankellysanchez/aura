// Supabase Edge Function — export-data
// Returns the caller's full MiTerapia data set as a JSON payload. The client
// writes it to disk and opens the OS share sheet so the user can save or
// email it to themselves. GDPR / App Store data-portability requirement.
//
// Deploy: npx supabase functions deploy export-data --project-ref vzhyjrhytositmixvqww

// @ts-expect-error — Deno std imports resolve at deploy time
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
// @ts-expect-error — supabase-js resolves at deploy time
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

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

  // @ts-expect-error — Deno global
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  // @ts-expect-error — Deno global
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE) {
    return json({ error: 'server_misconfigured' }, 500, origin);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
  const { data: authData, error: authErr } = await admin.auth.getUser(jwt);
  if (authErr || !authData?.user) return json({ error: 'invalid_token' }, 401, origin);
  const userId = authData.user.id;

  // Fetch everything owned by this user. Messages live under conversations,
  // so we fetch conversations first and then the messages filtered by those
  // ids — keeps the payload predictable even if a conversation is deleted
  // between the two reads.
  const [profileRes, moodRes, journalRes, exRes, goalsRes, convRes, achRes] =
    await Promise.all([
      admin.schema('miterapia').from('profiles').select('*').eq('id', userId).maybeSingle(),
      admin.schema('miterapia').from('mood_checkins').select('*').eq('user_id', userId),
      admin.schema('miterapia').from('journal_entries').select('*').eq('user_id', userId),
      admin.schema('miterapia').from('exercise_sessions').select('*').eq('user_id', userId),
      admin.schema('miterapia').from('goals').select('*').eq('user_id', userId),
      admin.schema('miterapia').from('conversations').select('*').eq('user_id', userId),
      admin.schema('miterapia').from('achievements_progress').select('*').eq('user_id', userId),
    ]);

  const convIds = (convRes.data ?? []).map((c: { id: string }) => c.id);
  const { data: messages } = convIds.length
    ? await admin
        .schema('miterapia')
        .from('messages')
        .select('*')
        .in('conversation_id', convIds)
        .order('created_at', { ascending: true })
    : { data: [] };

  const payload = {
    app: 'MiTerapia',
    schema_version: 1,
    exported_at: new Date().toISOString(),
    user: { id: userId, email: authData.user.email ?? null },
    profile: profileRes.data ?? null,
    mood_checkins: moodRes.data ?? [],
    journal_entries: journalRes.data ?? [],
    exercise_sessions: exRes.data ?? [],
    goals: goalsRes.data ?? [],
    achievements_progress: achRes.data ?? [],
    conversations: convRes.data ?? [],
    messages: messages ?? [],
  };

  return json(payload, 200, origin);
});
