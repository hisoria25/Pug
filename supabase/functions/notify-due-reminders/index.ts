// Supabase Edge Function — run on a daily pg_cron schedule (see
// docs/ROADMAP.md). Finds reminders and vaccination due-dates falling due
// in the next 24h across ALL owners and pushes them via Expo's push API.
//
// This is the "closed-app" notification path: lib/notifications.ts's local
// scheduling only fires while the app has been opened at least once after
// the reminder was created; a vet/kitchen-side write from the (not yet
// built) Partners dashboard never goes through the owner app's client code
// at all, so this cron is the only reliable delivery path for those.
//
// Deploy: `supabase functions deploy notify-due-reminders`
// Schedule (run once, in the SQL editor, after enabling the pg_cron
// extension under Database > Extensions):
//
//   select cron.schedule(
//     'notify-due-reminders-daily',
//     '0 8 * * *',  -- 08:00 UTC daily
//     $$
//     select net.http_post(
//       url := 'https://<project-ref>.supabase.co/functions/v1/notify-due-reminders',
//       headers := jsonb_build_object('Authorization', 'Bearer <service_role_key>')
//     );
//     $$
//   );
//
// Requires the `pg_net` extension (for net.http_post) alongside pg_cron.

import { createClient } from 'jsr:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

interface DueItem {
  owner_id: string;
  title: string;
}

Deno.serve(async () => {
  // service_role bypasses RLS — this function is trusted, not user-facing,
  // and is the only piece of the system that needs to read across all owners.
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  const windowEnd = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const [{ data: reminders, error: remErr }, { data: vax, error: vaxErr }] = await Promise.all([
    supabase
      .from('reminders')
      .select('title, due_at, pets!inner(owner_id)')
      .eq('done', false)
      .lte('due_at', windowEnd),
    supabase
      .from('vaccinations')
      .select('name, next_due, pets!inner(owner_id)')
      .not('next_due', 'is', null)
      .lte('next_due', windowEnd.slice(0, 10)),
  ]);
  if (remErr) throw remErr;
  if (vaxErr) throw vaxErr;

  const due: DueItem[] = [
    ...(reminders ?? []).map((r: any) => ({ owner_id: r.pets.owner_id, title: r.title })),
    ...(vax ?? []).map((v: any) => ({ owner_id: v.pets.owner_id, title: `${v.name} booster due` })),
  ];
  if (due.length === 0) return new Response('no reminders due', { status: 200 });

  const ownerIds = [...new Set(due.map((d) => d.owner_id))];
  const { data: profiles, error: profErr } = await supabase
    .from('profiles')
    .select('id, expo_push_token')
    .in('id', ownerIds)
    .not('expo_push_token', 'is', null);
  if (profErr) throw profErr;

  const tokenByOwner = new Map((profiles ?? []).map((p) => [p.id, p.expo_push_token as string]));
  const messages = due
    .filter((d) => tokenByOwner.has(d.owner_id))
    .map((d) => ({
      to: tokenByOwner.get(d.owner_id),
      title: 'Pug Passport reminder',
      body: d.title,
    }));
  if (messages.length === 0) return new Response('no push tokens for due reminders', { status: 200 });

  const resp = await fetch(EXPO_PUSH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(messages),
  });
  return new Response(await resp.text(), { status: resp.status });
});
