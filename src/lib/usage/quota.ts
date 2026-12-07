/* ──────────────────────────────────────────────────────────────
   Per-user daily generation cap.

   Every generation (and every refinement, which regenerates the whole
   plan) costs roughly $0.48 in Places + Routes + Gemini calls. Without a
   cap, one user — or one script — hammering "Try again" can drain the
   whole Google credit in an afternoon.

   The count comes from the `generations` telemetry table the recorder
   already writes, over a rolling 24 hours, using the existing
   (user_id, created_at desc) index. Only successful generations count:
   a "planner is busy" failure dies at Gemini before any Places or Routes
   spend, and charging the user's allowance for our outage would be unfair.

   Like the recorder, this fails open. If the count can't be read (no
   service key, table missing, network blip) the request goes ahead: a
   broken quota check must never be the thing that stops a trip.
   ────────────────────────────────────────────────────────────── */

import { createServiceClient } from "@/lib/supabase/server";

const WINDOW_MS = 24 * 60 * 60 * 1000;
const DEFAULT_LIMIT = 10;

/** Overridable from Vercel without a deploy of new code. 0 disables the cap. */
export function dailyGenerationLimit(): number {
  const raw = Number(process.env.DAILY_GENERATION_LIMIT);
  return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : DEFAULT_LIMIT;
}

export type QuotaResult =
  | { allowed: true }
  | { allowed: false; limit: number; resetAt: Date };

export async function checkGenerationQuota(userId: string): Promise<QuotaResult> {
  const limit = dailyGenerationLimit();
  if (limit === 0) return { allowed: true };
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { allowed: true };
  }

  try {
    const db = createServiceClient();

    // Admins test the planner constantly; capping them helps nobody.
    const { data: profile } = await db
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();
    if (profile?.role === "admin") return { allowed: true };

    const since = new Date(Date.now() - WINDOW_MS).toISOString();
    // Fetch just enough rows to decide: the oldest one in the window tells
    // us when the next slot frees up.
    const { data, error } = await db
      .from("generations")
      .select("created_at")
      .eq("user_id", userId)
      .eq("ok", true)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("[quota] count failed; allowing request:", error.message);
      return { allowed: true };
    }
    if ((data?.length ?? 0) < limit) return { allowed: true };

    // The window holds `limit` rows; the oldest of them ages out first.
    const oldest = data![data!.length - 1].created_at as string;
    return {
      allowed: false,
      limit,
      resetAt: new Date(new Date(oldest).getTime() + WINDOW_MS),
    };
  } catch (err) {
    console.error("[quota] check threw; allowing request:", err);
    return { allowed: true };
  }
}
