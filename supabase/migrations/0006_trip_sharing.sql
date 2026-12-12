-- ═══════════════════════════════════════════════════════════════
--  Citrip · shareable trip links
--
--  A trip gets an optional, unguessable share_token. While it is set,
--  anyone holding /t/<token> can view a read-only copy of the trip;
--  clearing it revokes the link. The public page reads through the
--  service role filtered by token, so no RLS policy is opened up and
--  trips without a token stay private exactly as before.
-- ═══════════════════════════════════════════════════════════════

alter table public.trips
  add column if not exists share_token text;

create unique index if not exists trips_share_token_key
  on public.trips (share_token)
  where share_token is not null;
