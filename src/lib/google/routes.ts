/* ──────────────────────────────────────────────────────────────
   Google Routes API — travel time between two points for a mode.
   Best-effort: returns null on any failure so the caller can fall
   back to the AI's estimated travel time.
   ────────────────────────────────────────────────────────────── */

import type { Transport } from "@/lib/types";
import { PRICING } from "@/lib/usage/pricing";
import type { CallRecorder } from "@/lib/usage/types";

const ROUTES_ENDPOINT =
  "https://routes.googleapis.com/directions/v2:computeRoutes";

type LatLng = { lat: number; lng: number };

function travelMode(transport: Transport): string {
  switch (transport) {
    case "walking":
      return "WALK";
    case "public":
      return "TRANSIT";
    case "driving":
    case "uber":
    default:
      return "DRIVE";
  }
}

/** Minutes to travel between two coordinates, or null if unavailable. */
export async function travelMinutes(
  from: LatLng,
  to: LatLng,
  transport: Transport,
  rec?: CallRecorder
): Promise<number | null> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) return null;

  const startedAt = Date.now();
  try {
    const res = await fetch(ROUTES_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "routes.duration",
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: from.lat, longitude: from.lng } } },
        destination: { location: { latLng: { latitude: to.lat, longitude: to.lng } } },
        travelMode: travelMode(transport),
      }),
    });

    rec?.recordFlat({
      provider: "routes",
      operation: "compute_routes",
      unitPrice: PRICING.routesElement,
      latencyMs: Date.now() - startedAt,
      ok: res.ok,
      statusCode: res.status,
    });

    if (!res.ok) return null;
    const data = await res.json();
    const duration: string | undefined = data?.routes?.[0]?.duration; // e.g. "720s"
    if (!duration) return null;
    const seconds = parseInt(duration.replace("s", ""), 10);
    if (Number.isNaN(seconds)) return null;
    return Math.round(seconds / 60);
  } catch {
    rec?.recordFlat({
      provider: "routes",
      operation: "compute_routes",
      unitPrice: PRICING.routesElement,
      latencyMs: Date.now() - startedAt,
      ok: false,
    });
    return null;
  }
}
