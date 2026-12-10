/* ──────────────────────────────────────────────────────────────
   Straight-line travel estimates, used only to choose the visiting
   order. Real minutes for the legs actually travelled still come
   from the Routes API afterwards.

   Why: a Google route matrix bills every origin×destination pair,
   so a 7-stop day cost 49 billable elements. Ranking orders by
   map distance is free and, inside one city, picks the same order
   as real travel times in almost every case; asking Google only
   for the 6 legs of the chosen order cuts Routes usage ~8x.
   ────────────────────────────────────────────────────────────── */

import type { Transport } from "@/lib/types";

type LatLng = { lat: number; lng: number };

/** Great-circle distance in kilometres. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Streets are not straight lines: real path length is typically ~1.3x the
// crow-flies distance in a city grid.
const DETOUR = 1.3;

/** Rough city speeds (km/h) and fixed per-leg overhead (minutes). */
const PROFILE: Record<Transport, { kmh: number; overheadMin: number }> = {
  walking: { kmh: 4.8, overheadMin: 0 },
  driving: { kmh: 25, overheadMin: 5 }, // parking and getting in/out
  uber: { kmh: 25, overheadMin: 5 }, // pickup wait
  public: { kmh: 16, overheadMin: 8 }, // waiting and transfers
};

/** Estimated minutes for one leg. */
export function estimateMinutes(a: LatLng, b: LatLng, transport: Transport): number {
  const p = PROFILE[transport] ?? PROFILE.driving;
  const km = haversineKm(a, b) * DETOUR;
  return Math.max(1, Math.round((km / p.kmh) * 60 + p.overheadMin));
}

/** Full NxN matrix of estimated minutes, at no API cost. */
export function estimatedMatrix(points: LatLng[], transport: Transport): number[][] {
  return points.map((a, i) =>
    points.map((b, j) => (i === j ? 0 : estimateMinutes(a, b, transport)))
  );
}
