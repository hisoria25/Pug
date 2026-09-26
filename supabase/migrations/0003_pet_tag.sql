-- ============================================================================
-- Lean QR "lost pet" tag: an owner can opt a pet into a public tag page
-- that shows only the pet's name and the owner's phone number, with a
-- one-tap call button. No other pet or profile data is ever exposed.
--
-- get_pet_tag() is SECURITY DEFINER so the anon (unauthenticated) role can
-- call it without any RLS policy that would otherwise expose whole rows of
-- `pets` or `profiles` publicly.
-- ============================================================================

alter table public.pets add column qr_enabled boolean not null default false;

create or replace function public.get_pet_tag(p_pet_id uuid)
returns table(name text, owner_phone text)
language sql stable security definer set search_path = public as $$
  select p.name, pr.phone
  from public.pets p
  join public.profiles pr on pr.id = p.owner_id
  where p.id = p_pet_id and p.qr_enabled = true;
$$;

grant execute on function public.get_pet_tag(uuid) to anon, authenticated;
