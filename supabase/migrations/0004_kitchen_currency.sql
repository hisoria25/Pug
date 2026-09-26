-- ============================================================================
-- Kitchens outside the UAE need their own currency (e.g. EGP for Cairo)
-- instead of the app hardcoding 'AED' for every order.
-- ============================================================================

alter table public.kitchens add column currency text not null default 'AED';
