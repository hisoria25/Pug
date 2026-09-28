// Supabase Edge Function — RevenueCat webhook receiver.
// Upserts public.subscriptions using service_role, since that table has no
// client write policy at all (see supabase/migrations/0005_subscriptions.sql).
//
// Deploy: `supabase functions deploy revenuecat-webhook`
// Then in the RevenueCat dashboard: Project settings > Integrations > Webhooks
//   URL:          https://<project-ref>.supabase.co/functions/v1/revenuecat-webhook
//   Auth header:  Authorization: Bearer <a shared secret you choose>
// Set that same secret as this function's REVENUECAT_WEBHOOK_SECRET env var
// (`supabase secrets set REVENUECAT_WEBHOOK_SECRET=...`) so only RevenueCat
// can call this endpoint.
//
// RevenueCat's `app_user_id` must be the Supabase auth.users id — set via
// `Purchases.logIn(session.user.id)` on the client (see lib/subscription.tsx).

import { createClient } from 'jsr:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const WEBHOOK_SECRET = Deno.env.get('REVENUECAT_WEBHOOK_SECRET');

// RevenueCat event types that mean "entitlement is currently active".
const ACTIVE_EVENTS = new Set(['INITIAL_PURCHASE', 'RENEWAL', 'UNCANCELLATION', 'PRODUCT_CHANGE']);
const INACTIVE_EVENTS = new Set(['CANCELLATION', 'EXPIRATION', 'BILLING_ISSUE']);

Deno.serve(async (req) => {
  if (WEBHOOK_SECRET) {
    const auth = req.headers.get('Authorization');
    if (auth !== `Bearer ${WEBHOOK_SECRET}`) {
      return new Response('unauthorized', { status: 401 });
    }
  }

  const body = await req.json();
  const event = body.event;
  const ownerId: string | undefined = event?.app_user_id;
  if (!ownerId) return new Response('missing app_user_id', { status: 400 });

  let status: string;
  if (ACTIVE_EVENTS.has(event.type)) status = 'active';
  else if (INACTIVE_EVENTS.has(event.type)) status = event.type === 'BILLING_ISSUE' ? 'active' : 'expired';
  else return new Response('ignored event type: ' + event.type, { status: 200 });

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
  const { error } = await supabase.from('subscriptions').upsert(
    {
      owner_id: ownerId,
      status,
      product_id: event.product_id ?? null,
      platform: event.store === 'APP_STORE' ? 'ios' : event.store === 'PLAY_STORE' ? 'android' : null,
      expires_at: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'owner_id' },
  );
  if (error) throw error;

  return new Response('ok', { status: 200 });
});
