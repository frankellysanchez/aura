// Supabase Edge Function — rc-webhook
// Receives RevenueCat server-to-server webhook events and syncs the user's
// plan column in miterapia.profiles. Authoritative source of truth for
// whether a user has Plus access. Without this, every user stays 'free'
// regardless of their purchase state.
//
// Configure in RevenueCat dashboard:
//   URL:  https://<project-ref>.functions.supabase.co/rc-webhook
//   Authorization header: Bearer <same value as RC_WEBHOOK_SECRET>
//
// Deploy:  npx supabase functions deploy rc-webhook --project-ref vzhyjrhytositmixvqww --no-verify-jwt
// Secrets: RC_WEBHOOK_SECRET, SUPABASE_URL (auto), SUPABASE_SERVICE_ROLE_KEY (auto)
//
// Note: --no-verify-jwt because RC calls us with its own shared secret,
// not a Supabase user JWT.

// @ts-expect-error — Deno std imports resolve at deploy time
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
// @ts-expect-error — supabase-js resolves at deploy time
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const PLUS_ENTITLEMENT = 'plus';

// Event types that grant (or re-grant) active Plus access.
const GRANT_EVENTS = new Set([
  'INITIAL_PURCHASE',
  'RENEWAL',
  'PRODUCT_CHANGE',
  'UNCANCELLATION',
  'NON_RENEWING_PURCHASE',
]);

// Event types that revoke access. CANCELLATION is NOT here: the user turned
// off auto-renew but keeps access until the period ends (EXPIRATION fires
// at that point). BILLING_ISSUE is a grace period — we leave plan alone.
const REVOKE_EVENTS = new Set(['EXPIRATION', 'SUBSCRIPTION_PAUSED']);

type RCEvent = {
  type: string;
  app_user_id: string;
  original_app_user_id?: string;
  transferred_from?: string[];
  transferred_to?: string[];
  entitlement_ids?: string[] | null;
  entitlements?: Record<string, unknown> | null;
  expiration_at_ms?: number | null;
  event_timestamp_ms?: number;
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function isUuid(s: string | undefined | null): boolean {
  if (!s) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
}

serve(async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  // @ts-expect-error — Deno global at deploy time
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  // @ts-expect-error — Deno global at deploy time
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  // @ts-expect-error — Deno global at deploy time
  const SECRET = Deno.env.get('RC_WEBHOOK_SECRET');

  if (!SUPABASE_URL || !SERVICE_ROLE || !SECRET) {
    return json({ error: 'server_misconfigured' }, 500);
  }

  // Verify the shared secret. RC sends whatever Authorization header we
  // configured in its dashboard — we expect 'Bearer <SECRET>'.
  const auth = req.headers.get('authorization') ?? '';
  const provided = auth.replace(/^Bearer\s+/i, '').trim();
  if (provided !== SECRET) return json({ error: 'unauthorized' }, 401);

  let payload: { event?: RCEvent; api_version?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: 'invalid_body' }, 400);
  }

  const event = payload.event;
  if (!event?.type || !event.app_user_id) {
    return json({ error: 'invalid_event' }, 400);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

  // --- TRANSFER: move Plus from the old app_user_id(s) to the new one(s).
  // Fires when an anonymous install completes a purchase and later signs in
  // with their Supabase id — RC re-assigns the entitlement to the logged-in
  // id and sends a TRANSFER event we use to reconcile our own mirror.
  if (event.type === 'TRANSFER') {
    const from = event.transferred_from ?? [];
    const to = event.transferred_to ?? [];
    const fromUuids = from.filter(isUuid);
    const toUuids = to.filter(isUuid);

    if (fromUuids.length > 0) {
      await admin
        .schema('miterapia')
        .from('profiles')
        .update({ plan: 'free' })
        .in('id', fromUuids);
    }
    if (toUuids.length > 0) {
      await admin
        .schema('miterapia')
        .from('profiles')
        .update({ plan: 'plus' })
        .in('id', toUuids);
    }
    return json({ ok: true, handled: 'transfer' });
  }

  // For all other events, we act on the single app_user_id on the event.
  // If RC is still using an anonymous id, skip — there's no profile row to
  // update until the user signs in and we call Purchases.logIn().
  if (!isUuid(event.app_user_id)) {
    return json({ ok: true, skipped: 'non_uuid_app_user_id' });
  }

  const hasPlus = (event.entitlement_ids ?? []).includes(PLUS_ENTITLEMENT);

  if (GRANT_EVENTS.has(event.type) && hasPlus) {
    await admin
      .schema('miterapia')
      .from('profiles')
      .update({ plan: 'plus' })
      .eq('id', event.app_user_id);
    return json({ ok: true, handled: 'grant' });
  }

  if (REVOKE_EVENTS.has(event.type)) {
    await admin
      .schema('miterapia')
      .from('profiles')
      .update({ plan: 'free' })
      .eq('id', event.app_user_id);
    return json({ ok: true, handled: 'revoke' });
  }

  // CANCELLATION / BILLING_ISSUE / TEST / anything else: acknowledge and
  // leave the plan untouched. EXPIRATION will follow for real terminations.
  return json({ ok: true, handled: 'ignored', type: event.type });
});
