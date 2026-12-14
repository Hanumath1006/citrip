/* ──────────────────────────────────────────────────────────────
   Google Places API (New) — venue lookup + photo proxying.
   All calls are best-effort: on failure they resolve to null so the
   itinerary still renders with the AI's own estimates.
   ────────────────────────────────────────────────────────────── */

import { PRICING } from "@/lib/usage/pricing";
import type { CallRecorder } from "@/lib/usage/types";

const PLACES_ENDPOINT = "https://places.googleapis.com/v1/places:searchText";

/** A single open→close interval from Google (day: 0=Sunday … 6=Saturday). */
export interface OpeningPeriod {
  open: { day: number; hour: number; minute: number };
  close?: { day: number; hour: number; minute: number };
}

export interface PlaceMatch {
  placeId: string;
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  rating: number | null;
  photoName: string | null; // Google photo resource name
  /** Author credit Google requires to be shown alongside the photo. */
  photoAuthor: { name: string; uri: string | null } | null;
  mapsUrl: string | null;
  openingPeriods: OpeningPeriod[] | null;
  weekdayText: string[] | null; // Google weekdayDescriptions (Monday-first)
}

function key() {
  return process.env.GOOGLE_MAPS_API_KEY;
}

/**
 * Look up the best-matching real venue for a stop name in a city.
 * Returns null if Places is unavailable or nothing matches.
 */
export async function findPlace(
  query: string,
  city: string,
  rec?: CallRecorder
): Promise<PlaceMatch | null> {
  const apiKey = key();
  if (!apiKey) {
    console.error("[places] GOOGLE_MAPS_API_KEY is not set — skipping lookup.");
    return null;
  }

  const startedAt = Date.now();
  try {
    const res = await fetch(PLACES_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.photos,places.googleMapsUri,places.regularOpeningHours",
      },
      body: JSON.stringify({
        textQuery: `${query}, ${city}`,
        maxResultCount: 1,
        languageCode: "en",
      }),
      // Places data changes slowly; cache briefly to save quota.
      next: { revalidate: 60 * 60 },
    });

    rec?.recordFlat({
      provider: "places",
      operation: "text_search",
      unitPrice: PRICING.placesTextSearch,
      latencyMs: Date.now() - startedAt,
      ok: res.ok,
      statusCode: res.status,
    });

    if (!res.ok) {
      // Surface the real reason (bad key, API not enabled, key restricted to
      // referrers/IPs, quota) instead of silently degrading.
      const detail = await res.text().catch(() => "");
      console.error(
        `[places] lookup failed for "${query}" — HTTP ${res.status}: ${detail.slice(0, 400)}`
      );
      return null;
    }
    const data = await res.json();
    const p = data?.places?.[0];
    if (!p) {
      console.warn(`[places] no match for "${query}, ${city}".`);
      return null;
    }

    const hours = p.regularOpeningHours;
    // `places.photos` in the field mask already includes authorAttributions,
    // so the credit costs nothing extra.
    const author = p.photos?.[0]?.authorAttributions?.[0];
    return {
      placeId: p.id,
      name: p.displayName?.text ?? query,
      address: p.formattedAddress ?? null,
      lat: p.location?.latitude ?? null,
      lng: p.location?.longitude ?? null,
      rating: typeof p.rating === "number" ? p.rating : null,
      photoName: p.photos?.[0]?.name ?? null,
      photoAuthor: author?.displayName
        ? { name: String(author.displayName), uri: author.uri ?? null }
        : null,
      mapsUrl: p.googleMapsUri ?? null,
      openingPeriods: Array.isArray(hours?.periods) ? hours.periods : null,
      weekdayText: Array.isArray(hours?.weekdayDescriptions)
        ? hours.weekdayDescriptions
        : null,
    };
  } catch (err) {
    rec?.recordFlat({
      provider: "places",
      operation: "text_search",
      unitPrice: PRICING.placesTextSearch,
      latencyMs: Date.now() - startedAt,
      ok: false,
    });
    console.error(`[places] lookup threw for "${query}":`, err);
    return null;
  }
}

/**
 * Build the URL to our own photo proxy so the API key never reaches the
 * browser. Returns null when there is no photo.
 *
 * The author credit is appended as `by` / `byUri` so it persists wherever
 * the URL does (see src/lib/photoCredit.ts). The proxy ignores both.
 */
export function photoProxyUrl(
  photoName: string | null,
  width = 1200,
  author: PlaceMatch["photoAuthor"] = null
) {
  if (!photoName) return null;
  const params = new URLSearchParams({ name: photoName, w: String(width) });
  if (author?.name) {
    params.set("by", author.name.slice(0, 80));
    if (author.uri) params.set("byUri", author.uri);
  }
  return `/api/photo?${params.toString()}`;
}

/** Fetch the raw photo bytes from Google (used by the proxy route). */
export async function fetchPhotoBytes(
  photoName: string,
  width: number
): Promise<
  | { body: ArrayBuffer; contentType: string; statusCode: number }
  | { body: null; statusCode: number | null }
> {
  const apiKey = key();
  if (!apiKey) return { body: null, statusCode: null };
  try {
    const url = `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=${width}&key=${apiKey}`;
    const res = await fetch(url, { next: { revalidate: 60 * 60 * 24 } });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(
        `[places] photo fetch failed — HTTP ${res.status}: ${detail.slice(0, 300)}`
      );
      return { body: null, statusCode: res.status };
    }
    return {
      body: await res.arrayBuffer(),
      contentType: res.headers.get("content-type") ?? "image/jpeg",
      statusCode: res.status,
    };
  } catch {
    return { body: null, statusCode: null };
  }
}

export interface CitySuggestion {
  placeId: string;
  /** "Frisco" */
  main: string;
  /** "TX, USA" */
  secondary: string;
}

/**
 * City suggestions for the planner's destination box, from Places
 * Autocomplete (New) limited to cities. Returns [] on any failure so the
 * field keeps working as a plain text box.
 */
export async function suggestCities(
  input: string
): Promise<{ suggestions: CitySuggestion[]; statusCode: number | null }> {
  const apiKey = key();
  if (!apiKey) return { suggestions: [], statusCode: null };
  try {
    const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat",
      },
      body: JSON.stringify({
        input,
        includedPrimaryTypes: ["(cities)"],
        languageCode: "en",
      }),
      // Same prefix, same answer: let repeat lookups come from cache.
      next: { revalidate: 60 * 60 * 24 },
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(
        `[places] autocomplete failed — HTTP ${res.status}: ${detail.slice(0, 300)}`
      );
      return { suggestions: [], statusCode: res.status };
    }
    const data = await res.json();
    const suggestions: CitySuggestion[] = [];
    for (const s of data?.suggestions ?? []) {
      const p = s?.placePrediction;
      const main = p?.structuredFormat?.mainText?.text;
      if (!p?.placeId || !main) continue;
      suggestions.push({
        placeId: p.placeId,
        main: String(main),
        secondary: String(p.structuredFormat?.secondaryText?.text ?? ""),
      });
    }
    return { suggestions: suggestions.slice(0, 5), statusCode: res.status };
  } catch (err) {
    console.error("[places] autocomplete threw:", err);
    return { suggestions: [], statusCode: null };
  }
}
