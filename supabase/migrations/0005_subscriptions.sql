-- ============================================================================
-- Subscriptions — written only by the RevenueCat webhook Edge Function
-- (service_role), never by the client. The owner can read their own row to
-- know if they're entitled; RLS enforces they can't write it themselves.
-- ============================================================================

create table public.subscriptions (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  status      text not null default 'inactive',   -- active | expired | cancelled | inactive
  product_id  text,
  platform    text,                                -- ios | android
  expires_at  timestamptz,
  updated_at  timestamptz not null default now(),
  unique (owner_id)
);

alter table public.subscriptions enable row level security;

create policy "subscriptions owner read" on public.subscriptions
  for select using (owner_id = auth.uid());

-- No insert/update/delete policy for any client role: only service_role
-- (which bypasses RLS entirely) can write this table, from the webhook.
