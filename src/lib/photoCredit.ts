/* ──────────────────────────────────────────────────────────────
   Photo credits for Google Places images.

   Google's terms require each place photo to show its author's
   attribution. Rather than adding columns to `stops` and the bookmark
   tables, the credit rides along in the photo proxy URL itself
   (`by` / `byUri`). That URL is already what gets persisted, so saved
   trips, favourites and trip covers all keep their credit with no
   migration — and older URLs without it simply show no credit.
   ────────────────────────────────────────────────────────────── */

export interface PhotoCredit {
  name: string;
  /** Contributor profile on Google Maps, or null if absent or untrusted. */
  href: string | null;
}

/**
 * Google returns contributor links as protocol-relative
 * `//maps.google.com/maps/contrib/…`. Only Google-hosted https links are
 * kept: photo URLs saved through the bookmarks API come from the client,
 * so the value can't be trusted to be a safe link.
 */
export function safeContributorUri(uri: string | null | undefined): string | null {
  if (!uri) return null;
  try {
    const u = new URL(uri.startsWith("//") ? `https:${uri}` : uri);
    if (u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase();
    const google =
      host === "maps.google.com" ||
      host === "www.google.com" ||
      host === "google.com" ||
      host.endsWith(".google.com");
    return google ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Read the credit back out of a `/api/photo?...&by=...` URL. */
export function parsePhotoCredit(photoUrl: string | null | undefined): PhotoCredit | null {
  if (!photoUrl) return null;
  try {
    const u = new URL(photoUrl, "https://citrip.local");
    const name = u.searchParams.get("by")?.trim().slice(0, 80);
    if (!name) return null;
    return { name, href: safeContributorUri(u.searchParams.get("byUri")) };
  } catch {
    return null;
  }
}
