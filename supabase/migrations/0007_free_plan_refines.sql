-- ═══════════════════════════════════════════════════════════════
--  Citrip · free-plan refinement tracking
--
--  The free plan allows a few refinements per trip. A refinement is its
--  own generations row; base_generation_id points it at the original
--  (unrefined) generation it is adjusting, so refinements can be counted
--  per trip. Null for fresh generations and for every row written before
--  this migration.
-- ═══════════════════════════════════════════════════════════════

alter table public.generations
  add column if not exists base_generation_id uuid
    references public.generations (id) on delete set null;

create index if not exists generations_base_idx
  on public.generations (base_generation_id)
  where base_generation_id is not null;
