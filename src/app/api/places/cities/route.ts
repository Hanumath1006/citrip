import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { suggestCities } from "@/lib/google/places";
import { recordStandaloneCall } from "@/lib/usage/recorder";
import { PRICING } from "@/lib/usage/pricing";

/**
 * City suggestions for the planner's destination field. Signed-in only, so
 * the (paid) lookup can't be used by anyone outside the app.
 */
export async function GET(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const q = (new URL(request.url).searchParams.get("q") ?? "").trim();
  if (q.length < 2 || q.length > 60) {
    return NextResponse.json({ suggestions: [] });
  }

  const startedAt = Date.now();
  const { suggestions, statusCode } = await suggestCities(q);
  await recordStandaloneCall({
    provider: "places",
    operation: "autocomplete",
    unitPrice: PRICING.placesAutocomplete,
    latencyMs: Date.now() - startedAt,
    ok: statusCode === 200,
    statusCode: statusCode ?? undefined,
  });

  return NextResponse.json(
    { suggestions },
    { headers: { "Cache-Control": "private, max-age=3600" } }
  );
}
