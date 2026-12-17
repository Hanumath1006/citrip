import { createHash } from "node:crypto";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * Guest previews: one real plan without an account, kept deliberately cheap.
 *
 * A plan costs real money (Places, Routes, Gemini), so guests get:
 *   - one plan per browser (a cookie set on success),
 *   - three plans per network per day (a salted IP hash, never the raw IP),
 *   - a single day only, and no refinements,
 *   - and an app-wide daily cap (GUEST_DAILY_CAP, default 10; 0 turns
 *     guest plans off), which bounds the worst case even if bots ignore the
 *     first two. Past the cap, people are simply asked to sign up.
 *
 * Unlike the signed-in quota, these checks fail CLOSED: if the count can't
 * be read, the guest is asked to sign up rather than spending unchecked.
 */

export const GUEST_COOKIE = "citrip_guest_used";
export const GUEST_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

// More than one: campus, office and café Wi-Fi put many people behind a
// single IP. The cookie still limits each browser, and the daily cap
// bounds the total, so this only has to slow down cookie-clearing.
const PER_NETWORK_PER_DAY = 3;

export function guestDailyCap(): number {
  const raw = Number(process.env.GUEST_DAILY_CAP);
  return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 10;
}

/** Best-effort client IP behind Vercel's proxy. */
function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (
    fwd?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

/** Salted so the stored value can't be reversed into an IP address. */
export function ipHash(request: Request): string {
  const salt =
    process.env.IP_HASH_SALT ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "citrip";
  return createHash("sha256")
    .update(`${salt}:${clientIp(request)}`)
    .digest("hex")
    .slice(0, 32);
}

export type GuestCheck =
  | { kind: "ok"; ipHash: string }
  | { kind: "used" }
  | { kind: "busy" };

export async function checkGuest(
  request: Request,
  alreadyUsedCookie: boolean
): Promise<GuestCheck> {
  if (alreadyUsedCookie) return { kind: "used" };
  const cap = guestDailyCap();
  if (cap === 0) return { kind: "busy" };

  const hash = ipHash(request);
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  try {
    const supabase = createServiceClient();
    const [network, global] = await Promise.all([
      supabase
        .from("generations")
        .select("id", { count: "exact", head: true })
        .eq("is_guest", true)
        .eq("ok", true)
        .eq("ip_hash", hash)
        .gte("created_at", dayAgo),
      supabase
        .from("generations")
        .select("id", { count: "exact", head: true })
        .eq("is_guest", true)
        .gte("created_at", dayAgo),
    ]);
    if (network.error || global.error) return { kind: "busy" };
    if ((network.count ?? 0) >= PER_NETWORK_PER_DAY) return { kind: "used" };
    // Failed guest attempts count toward the global cap too: they still
    // cost money, and a bot hammering errors should not get a free pass.
    if ((global.count ?? 0) >= cap) return { kind: "busy" };
    return { kind: "ok", ipHash: hash };
  } catch {
    return { kind: "busy" };
  }
}
