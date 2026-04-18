// Supabase Edge Function — delete-account
// Permanently deletes the signed-in user's auth row. All miterapia.* tables
// have ON DELETE CASCADE on user_id → auth.users(id), so the user's data
// is removed transitively. Irreversible — the client must confirm first.
//
// Deploy:  npx supabase functions deploy delete-account --project-ref vzhyjrhytositmixvqww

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

  // @ts-expect-error — Deno global at deploy time
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  // @ts-expect-error — Deno global at deploy time
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE) {
    return json({ error: 'server_misconfigured' }, 500, origin);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
  const { data: authData, error: authErr } = await admin.auth.getUser(jwt);
  if (authErr || !authData?.user) return json({ error: 'invalid_token' }, 401, origin);

  const { error: delErr } = await admin.auth.admin.deleteUser(authData.user.id);
  if (delErr) {
    console.error('delete user failed', delErr);
    return json({ error: 'delete_failed', detail: delErr.message }, 500, origin);
  }

  return json({ ok: true }, 200, origin);
});
