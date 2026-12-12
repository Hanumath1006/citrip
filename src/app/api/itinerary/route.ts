import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { generateItinerary } from "@/lib/itinerary/generate";
import { UsageRecorder } from "@/lib/usage/recorder";
import {
  checkRefine,
  getFreePlanUsage,
  refinesPerTrip,
  resetLabel,
} from "@/lib/usage/quota";
import type { PlannerInput } from "@/lib/types";
import { MAX_TRIP_DAYS, requestedDayCount } from "@/lib/types";
import {
  PlannerUnavailableError,
  type PlannedItinerary,
} from "@/lib/ai/planner";

export const runtime = "nodejs";
export const maxDuration = 60;

interface Body extends PlannerInput {
  refinement?: string;
  previous?: PlannedItinerary;
  /** The original generation a refinement adjusts, for the per-trip allowance. */
  baseGenerationId?: string;
}

function validate(b: Partial<Body>): string | null {
  if (!b.city?.trim()) return "Please enter a city.";
  if (!b.date) return "Please pick a date.";
  if (!b.timeStart || !b.timeEnd) return "Please set a time window.";
  if (b.timeEnd <= b.timeStart) return "End time must be after start time.";

  // A missing endDate means a single-day outing, which stays valid.
  const endDate = b.endDate || b.date;
  if (endDate < b.date) return "The end date can't be before the start date.";
  if (requestedDayCount(b.date, endDate) > MAX_TRIP_DAYS) {
    return `Trips are limited to ${MAX_TRIP_DAYS} days for now — try a shorter range.`;
  }
  return null;
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const invalid = validate(body);
  if (invalid) {
    return NextResponse.json({ error: invalid }, { status: 400 });
  }

  // Free-plan allowance, checked before any paid API call so a capped
  // request costs nothing. A refinement of a known trip draws on that
  // trip's refine allowance; anything else uses up one of the month's trips.
  const refine = body.refinement
    ? await checkRefine(user.id, body.baseGenerationId)
    : null;

  if (refine?.kind === "limit") {
    return NextResponse.json(
      {
        error: `You've used the ${refine.limit} free changes for this plan. To change it again, edit the inputs to plan a fresh trip.`,
        code: "refine_limit",
      },
      { status: 429 }
    );
  }

  const countsAsTrip = !refine || refine.kind === "as_new_trip";
  const usage = await getFreePlanUsage(user.id);
  if (countsAsTrip && !usage.unlimited && usage.left <= 0) {
    return NextResponse.json(
      {
        error: `You've used your ${usage.limit} free trips for this month. More unlock on ${resetLabel(usage.resetAt)}. Your saved trips are still here.`,
        code: "monthly_limit",
        resetAt: usage.resetAt.toISOString(),
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            Math.max(1, Math.ceil((usage.resetAt.getTime() - Date.now()) / 1000))
          ),
        },
      }
    );
  }
  const baseGenerationId = refine?.kind === "ok" ? refine.baseGenerationId : null;

  const input: PlannerInput = {
    city: body.city.trim(),
    date: body.date,
    endDate: body.endDate || body.date,
    timeStart: body.timeStart,
    timeEnd: body.timeEnd,
    budget: body.budget,
    travelStyle: body.travelStyle,
    transport: body.transport,
    interests: body.interests ?? [],
  };

  // Tracks every third-party call this request makes so the admin dashboard
  // can price it. Flushed once below, on both the success and failure paths —
  // a generation that failed halfway still cost real money.
  const rec = new UsageRecorder(user.id);

  try {
    const { itinerary, plan } = await generateItinerary(input, {
      refinement: body.refinement,
      previous: body.previous,
      rec,
    });

    const generationId = await rec.flush({
      input,
      stopCount: itinerary.days.reduce((n, d) => n + d.stops.length, 0),
      dayCount: itinerary.days.length,
      // A refinement with no valid base was charged as a new trip, so it is
      // recorded as one; otherwise the monthly count would miss it.
      refined: !countsAsTrip,
      baseGenerationId,
      ok: true,
    });

    return NextResponse.json({
      itinerary,
      plan,
      generationId,
      // Refinements keep pointing at the original trip; a fresh plan is its
      // own base.
      baseGenerationId: baseGenerationId ?? generationId,
      tripsLeft: usage.unlimited
        ? null
        : Math.max(0, usage.left - (countsAsTrip ? 1 : 0)),
      refinesLeft: countsAsTrip
        ? usage.unlimited
          ? null
          : refinesPerTrip()
        : refine?.kind === "ok"
          ? refine.left
          : null,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate itinerary.";
    console.error("Itinerary generation failed:", err);

    await rec.flush({
      input,
      refined: !countsAsTrip,
      baseGenerationId,
      ok: false,
      // The admin usage view gets the provider's real reason; the user gets
      // the neutral message below.
      error: err instanceof PlannerUnavailableError ? err.detail : message,
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
