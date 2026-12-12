import { Navigation } from "lucide-react";
import type { ItineraryStop, Transport } from "@/lib/types";

/**
 * Map of one day's route plus a "Start navigation" hand-off to Google Maps.
 *
 * Both use Google products on purpose: the stops come from Google Places,
 * and Google's terms only allow that data on a Google map.
 *
 * - The map is a Maps Embed API iframe, which Google does not charge for.
 *   It needs a browser-visible key (NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY) that
 *   should be a separate key restricted to the Maps Embed API and to
 *   citrip.app; without it the map is simply left out.
 * - Navigation is a plain Maps URL: no key, no cost. It opens the Google
 *   Maps app on phones that have it.
 */

const EMBED_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;

/** Google's limits: 9 waypoints in a Maps URL, 20 in an embed. */
const NAV_MAX_WAYPOINTS = 9;
const EMBED_MAX_WAYPOINTS = 20;

type Located = ItineraryStop & { lat: number; lng: number };

function located(stops: ItineraryStop[]): Located[] {
  return stops.filter(
    (s): s is Located => typeof s.lat === "number" && typeof s.lng === "number"
  );
}

function coords(s: Located) {
  return `${s.lat},${s.lng}`;
}

/** Embed accepts `place_id:` for an exact pin, else plain coordinates. */
function embedPoint(s: Located) {
  return s.placeId ? `place_id:${s.placeId}` : coords(s);
}

function navMode(t: Transport) {
  if (t === "walking") return "walking";
  if (t === "public") return "transit";
  return "driving"; // driving and rideshare
}

export function navigationUrl(stops: ItineraryStop[]): string | null {
  const pts = located(stops);
  if (pts.length === 0) return null;
  const mode = navMode(pts[0].travelMode);

  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("travelmode", mode);

  // Google doesn't support stops along the way for transit, so transit
  // riders get directions to the first stop; each stop card links onward.
  const route =
    mode === "transit" ? pts.slice(0, 1) : pts.slice(0, NAV_MAX_WAYPOINTS + 1);
  const dest = route[route.length - 1];
  const via = route.slice(0, -1);

  // No origin: Google Maps starts from wherever the user is.
  url.searchParams.set("destination", coords(dest));
  if (dest.placeId) url.searchParams.set("destination_place_id", dest.placeId);
  if (via.length) {
    url.searchParams.set("waypoints", via.map(coords).join("|"));
    if (via.every((s) => s.placeId)) {
      url.searchParams.set(
        "waypoint_place_ids",
        via.map((s) => s.placeId).join("|")
      );
    }
  }
  return url.toString();
}

function embedUrl(stops: ItineraryStop[]): string | null {
  if (!EMBED_KEY) return null;
  const pts = located(stops);
  if (pts.length === 0) return null;

  if (pts.length === 1) {
    const url = new URL("https://www.google.com/maps/embed/v1/place");
    url.searchParams.set("key", EMBED_KEY);
    url.searchParams.set("q", embedPoint(pts[0]));
    return url.toString();
  }

  const route = pts.slice(0, EMBED_MAX_WAYPOINTS + 2);
  const url = new URL("https://www.google.com/maps/embed/v1/directions");
  url.searchParams.set("key", EMBED_KEY);
  url.searchParams.set("origin", embedPoint(route[0]));
  url.searchParams.set("destination", embedPoint(route[route.length - 1]));
  const via = route.slice(1, -1);
  if (via.length) url.searchParams.set("waypoints", via.map(embedPoint).join("|"));
  const mode = navMode(route[0].travelMode);
  // Transit is left to Google to pick, since it doesn't route via stops.
  if (mode !== "transit") url.searchParams.set("mode", mode);
  return url.toString();
}

export function DayRoute({
  stops,
  label,
}: {
  stops: ItineraryStop[];
  /** For screen readers, e.g. "Day 2". */
  label?: string;
}) {
  const nav = navigationUrl(stops);
  const map = embedUrl(stops);
  if (!nav && !map) return null;

  const transit = stops[0]?.travelMode === "public";

  return (
    <div className="mb-5 overflow-hidden rounded-[var(--radius-card)] border border-card-edge bg-surface shadow-[var(--shadow-card)]">
      {map && (
        <iframe
          title={`Map of ${label ?? "this day"}'s route`}
          src={map}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="block h-64 w-full border-0 sm:h-80"
        />
      )}
      {nav && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <p className="text-sm text-muted">
            {transit
              ? "Get transit directions to your first stop."
              : "Every stop loaded in order, starting from where you are."}
          </p>
          <a
            href={nav}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-pill)] bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand/90"
          >
            <Navigation className="h-4 w-4" />
            {transit ? "Directions to stop 1" : "Start navigation"}
          </a>
        </div>
      )}
    </div>
  );
}
