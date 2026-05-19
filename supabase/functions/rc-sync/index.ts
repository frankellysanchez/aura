// Supabase Edge Function — rc-sync
// Reconciles the signed-in user's mirrored miterapia.profiles.plan with
// RevenueCat's current entitlement state. This is the client-triggered
// safety net for missed/delayed rc-webhook events.
//
// Deploy:  npx supabase functions deploy rc-sync --project-ref vzhyjrhytositmixvqww
// Secrets: REVENUECAT_REST_API_KEY, SUPABASE_URL (auto), SUPABASE_SERVICE_ROLE_KEY (auto)

// @ts-expect-error — Deno std imports resolve at deploy time
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
// @ts-expect-error — supabase-js resolves at deploy time
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const PLUS_ENTITLEMENT = 'plus';

type RevenueCatSubscriber = {
  subscriber?: {
    entitlements?: Record<
      string,
      {
        expires_date?: string | null;
      }
    >;
  };
};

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

function entitlementIsActive(expiresDate?: string | null): boolean {
  if (!expiresDate) return true;
  return new Date(expiresDate).getTime() > Date.now();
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
  // @ts-expect-error — Deno global at deploy time
  const RC_REST_API_KEY = Deno.env.get('REVENUECAT_REST_API_KEY');

  if (!SUPABASE_URL || !SERVICE_ROLE || !RC_REST_API_KEY) {
    return json({ error: 'server_misconfigured' }, 500, origin);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
  const { data: authData, error: authErr } = await admin.auth.getUser(jwt);
  if (authErr || !authData?.user) return json({ error: 'invalid_token' }, 401, origin);
  const userId = authData.user.id;

  const rcRes = await fetch(
    `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${RC_REST_API_KEY}`,
      },
    }
  );

  if (!rcRes.ok) {
    console.error('revenuecat subscriber sync failed', rcRes.status);
    return json({ error: 'revenuecat_unavailable' }, 502, origin);
  }

  const payload = (await rcRes.json()) as RevenueCatSubscriber;
  const plus = payload.subscriber?.entitlements?.[PLUS_ENTITLEMENT];
  const plan = entitlementIsActive(plus?.expires_date) ? 'plus' : 'free';

  const { error: updateErr } = await admin
    .schema('miterapia')
    .from('profiles')
    .update({ plan })
    .eq('id', userId);

  if (updateErr) {
    console.error('profile plan sync failed', updateErr);
    return json({ error: 'profile_sync_failed' }, 500, origin);
  }

  return json({ ok: true, plan }, 200, origin);
});
