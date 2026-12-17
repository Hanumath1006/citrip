-- Guest previews: one free plan without an account.
--
-- Guest generations have no user, so they are flagged and tagged with a
-- salted hash of the visitor's IP (never the IP itself) to enforce the
-- per-visitor and app-wide daily caps in src/lib/usage/guest.ts.

alter table public.generations
  add column if not exists is_guest boolean not null default false,
  add column if not exists ip_hash text;

create index if not exists generations_guest_idx
  on public.generations (created_at desc)
  where is_guest;

create index if not exists generations_guest_ip_idx
  on public.generations (ip_hash, created_at desc)
  where is_guest;
