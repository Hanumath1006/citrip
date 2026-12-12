/* ──────────────────────────────────────────────────────────────
   Free-plan allowance.

   Every generation (and every refinement, which regenerates the whole
   plan) costs real money in Places + Routes + Gemini calls, so the free
   plan is:

     • FREE_TRIPS_PER_MONTH new itineraries per calendar month (UTC),
       default 3, resetting on the 1st;
     • FREE_REFINES_PER_TRIP refinements of each of those, default 2,
       which do not use up a trip.

   Counts come from the `generations` telemetry table the recorder already
   writes. Only successful generations count: a "planner is busy" failure
   dies before any Places or Routes spend, and charging the user's
   allowance for our outage would be unfair. Admins are exempt.

   Like the recorder, this fails open. If the count can't be read (no
   service key, table missing, network blip) the request goes ahead: a
   broken quota check must never be the thing that stops a trip.
   ────────────────────────────────────────────────────────────── */

import { cache } from "react";
import { createServiceClient } from "@/lib/supabase/server";

const DEFAULT_TRIPS_PER_MONTH = 3;
const DEFAULT_REFINES_PER_TRIP = 2;

function envLimit(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

/** Overridable from Vercel without new code. 0 disables the limit. */
export function tripsPerMonth(): number {
  return envLimit("FREE_TRIPS_PER_MONTH", DEFAULT_TRIPS_PER_MONTH);
}
export function refinesPerTrip(): number {
  return envLimit("FREE_REFINES_PER_TRIP", DEFAULT_REFINES_PER_TRIP);
}

function monthWindow(now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const resetAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return { start, resetAt };
}

function quotaReady() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export interface FreePlanUsage {
  /** Admins and fail-open cases: no meter, no limit. */
  unlimited: boolean;
  limit: number;
  used: number;
  left: number;
  resetAt: Date;
}

/**
 * How much of this month's free allowance the user has used. Wrapped in
 * cache() so the app shell and the planner page share one read per request.
 */
export const getFreePlanUsage = cache(
  async (userId: string): Promise<FreePlanUsage> => {
    const limit = tripsPerMonth();
    const { start, resetAt } = monthWindow();
    const open: FreePlanUsage = { unlimited: true, limit, used: 0, left: limit, resetAt };
    if (limit === 0 || !quotaReady()) return open;

    try {
      const db = createServiceClient();

      // Admins test the planner constantly; capping them helps nobody.
      const { data: profile } = await db
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();
      if (profile?.role === "admin") return open;

      const { count, error } = await db
        .from("generations")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("ok", true)
        .eq("refined", false)
        .gte("created_at", start.toISOString());

      if (error) {
        console.error("[quota] count failed; allowing request:", error.message);
        return open;
      }
      const used = count ?? 0;
      return { unlimited: false, limit, used, left: Math.max(0, limit - used), resetAt };
    } catch (err) {
      console.error("[quota] check threw; allowing request:", err);
      return open;
    }
  }
);

export type RefineCheck =
  | { kind: "ok"; baseGenerationId: string; left: number | null }
  /** No valid base to refine against, so this run counts as a new trip. */
  | { kind: "as_new_trip" }
  | { kind: "limit"; limit: number };

/**
 * Whether the user may refine the trip that started as `baseGenerationId`.
 * `left` is how many refinements remain *after* this one (null = unlimited).
 */
export async function checkRefine(
  userId: string,
  baseGenerationId: string | undefined
): Promise<RefineCheck> {
  const limit = refinesPerTrip();
  if (!baseGenerationId || !/^[0-9a-f-]{36}$/i.test(baseGenerationId)) {
    return { kind: "as_new_trip" };
  }
  if (!quotaReady()) return { kind: "ok", baseGenerationId, left: limit };

  try {
    const db = createServiceClient();

    // The base must be this user's own, successful, unrefined generation;
    // anything else could be used to borrow someone else's allowance.
    const { data: base } = await db
      .from("generations")
      .select("id")
      .eq("id", baseGenerationId)
      .eq("user_id", userId)
      .eq("ok", true)
      .eq("refined", false)
      .maybeSingle();
    if (!base) return { kind: "as_new_trip" };

    const usage = await getFreePlanUsage(userId);
    if (usage.unlimited || limit === 0) {
      return { kind: "ok", baseGenerationId, left: null };
    }

    const { count, error } = await db
      .from("generations")
      .select("id", { count: "exact", head: true })
      .eq("base_generation_id", baseGenerationId)
      .eq("ok", true);
    if (error) return { kind: "ok", baseGenerationId, left: limit };

    const used = count ?? 0;
    if (used >= limit) return { kind: "limit", limit };
    return { kind: "ok", baseGenerationId, left: limit - used - 1 };
  } catch (err) {
    console.error("[quota] refine check threw; allowing request:", err);
    return { kind: "ok", baseGenerationId, left: limit };
  }
}

/** "Jan 1" — the reset date, shown in UTC to match how the month is counted. */
export function resetLabel(resetAt: Date): string {
  return resetAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
