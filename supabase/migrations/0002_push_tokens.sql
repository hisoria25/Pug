-- ============================================================================
-- Add the Expo push token column that lib/queries.ts:updatePushToken()
-- already writes to. Needed for push notifications (see docs/ROADMAP.md).
-- ============================================================================

alter table public.profiles add column expo_push_token text;
