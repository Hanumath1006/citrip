import { getProfile, getUser } from "@/lib/auth";
import Link from "next/link";
import { cookies } from "next/headers";
import { getFreePlanUsage, resetLabel } from "@/lib/usage/quota";
import { GUEST_COOKIE } from "@/lib/usage/guest";
import { Card } from "@/components/ui/primitives";
import { PlannerForm } from "@/components/planner/PlannerForm";
import { MapBackdrop } from "@/components/planner/MapBackdrop";
import type { Budget, Transport, TravelStyle } from "@/lib/types";

export const metadata = { title: "Plan an outing — Citrip" };

export default async function PlanPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const [profile, user, { edit }] = await Promise.all([
    getProfile(),
    getUser(),
    searchParams,
  ]);
  const usage = user ? await getFreePlanUsage(user.id) : null;
  const guestUsed = !user && (await cookies()).has(GUEST_COOKIE);
  const outOfTrips: React.ReactNode =
    usage && !usage.unlimited && usage.left === 0 ? (
      `You've used your ${usage.limit} free trips this month. More unlock on ${resetLabel(usage.resetAt)} — your saved trips are still here.`
    ) : guestUsed ? (
      <>
        You&apos;ve had your free preview.{" "}
        <Link href="/signup?next=/plan" className="font-semibold text-brand hover:underline">
          Sign up free
        </Link>{" "}
        to get 3 plans every month and save them.
      </>
    ) : null;

  // ?edit=1 means "change the plan I just got" rather than "start fresh", so
  // the form restores the inputs that produced it instead of profile defaults.
  const editing = edit === "1";

  return (
    // `isolate` keeps the backdrop's negative z-index inside this page
    // instead of slipping behind the app shell's own background.
    <div className="relative isolate overflow-x-clip">
      <MapBackdrop />
      <div className="mx-auto max-w-3xl px-5 py-10">
      <header className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-wide text-accent">
          {editing ? "Edit plan" : "New adventure"}
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          {editing ? "Change your inputs" : "Let's plan your day out"}
        </h1>
        <p className="mt-2 text-muted">
          {editing
            ? "Adjust anything below and we'll rebuild the itinerary from scratch."
            : "Pick a city and your vibe — we'll map out real places, the best route and the weather."}
        </p>
      </header>

      <Card className="p-6 sm:p-8">
        <PlannerForm
          prefillFromSession={editing}
          blockedReason={outOfTrips}
          guest={!user}
          defaults={{
            city: profile?.home_city ?? "",
            budget: (profile?.default_budget as Budget) ?? undefined,
            travelStyle: (profile?.default_style as TravelStyle) ?? undefined,
            transport: (profile?.default_transport as Transport) ?? undefined,
            interests: profile?.default_interests?.length
              ? profile.default_interests
              : undefined,
          }}
        />
      </Card>
      </div>
    </div>
  );
}
