import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Clock, Wallet, CalendarDays, ArrowRight } from "lucide-react";
import { getSharedTrip } from "@/lib/trips";
import { formatCostRange, formatDuration, dateRangeLabel } from "@/lib/utils";
import { DayItinerary, DayNav } from "@/components/itinerary/DayItinerary";
import { DataAttribution } from "@/components/ui/Attribution";
import { Logo } from "@/components/ui/Logo";
import { MapBackdrop } from "@/components/planner/MapBackdrop";

/* The public, read-only copy of a shared trip. It sits outside the signed-in
   app shell, so a friend tapping the link from a DM sees the plan straight
   away, then a nudge to plan their own. Always rendered fresh, so turning
   the link off takes effect immediately. */

export const dynamic = "force-dynamic";

// generateMetadata and the page both need the trip; cache() makes it one read.
const loadTrip = cache(getSharedTrip);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const it = await loadTrip(token);
  if (!it) return { title: "Trip not found — Citrip", robots: { index: false } };

  const title = `${it.title} — planned with Citrip`;
  const description =
    it.summary || `A day out in ${it.input.city}, planned in seconds with Citrip.`;
  return {
    title,
    description,
    // Shared plans are for the people they were sent to, not search engines.
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "article", siteName: "Citrip" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedTripPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const it = await loadTrip(token);
  if (!it) notFound();

  const multiDay = it.days.length > 1;
  const stopCount = it.days.reduce((n, d) => n + d.stops.length, 0);

  return (
    <div className="relative isolate min-h-screen overflow-x-clip">
      <MapBackdrop />

      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
        <Logo />
        <Link
          href="/signup"
          className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-pill)] bg-ink px-4 text-sm font-medium text-white transition hover:opacity-90"
        >
          Plan your own <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-16 pt-4">
        <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
          Shared with you
        </span>
        <p className="mt-4 text-sm uppercase tracking-wide text-faint">
          {it.input.city} · {dateRangeLabel(it.input.date, it.input.endDate)}
        </p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight">
          {it.title}
        </h1>
        <p className="mt-2 text-muted">{it.summary}</p>

        <div
          className={`mt-6 grid gap-3 ${multiDay ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}
        >
          {multiDay && (
            <Stat icon={CalendarDays} label="Days" value={String(it.days.length)} />
          )}
          <Stat icon={MapPin} label="Stops" value={String(stopCount)} />
          <Stat
            icon={Clock}
            label={multiDay ? "Hours/day" : "Duration"}
            value={formatDuration(it.durationHours * 60)}
          />
          <Stat
            icon={Wallet}
            label={multiDay ? "Est. total" : "Est. cost"}
            value={formatCostRange(it.estCostLow, it.estCostHigh)}
          />
        </div>

        {multiDay && (
          <div className="mt-6">
            <DayNav days={it.days} />
          </div>
        )}

        <div className="mt-8 space-y-10">
          {it.days.map((day) => (
            <DayItinerary
              key={day.dayIndex}
              day={day}
              city={it.input.city}
              showHeader={multiDay}
              readOnly
            />
          ))}
        </div>
        <DataAttribution google weather className="mt-2" />

        <section className="mt-10 rounded-[var(--radius-card)] border border-card-edge bg-surface p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">
            Plan your own day out in seconds
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Pick any city and what you love. Citrip builds the whole day with
            real places, the best route, opening hours and the weather.
          </p>
          <Link
            href="/signup"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-[var(--radius-pill)] bg-ink px-6 text-sm font-medium text-white transition hover:opacity-90"
          >
            Try Citrip free <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-surface p-4 text-center">
      <Icon className="mx-auto h-4 w-4 text-faint" />
      <p className="mt-1.5 text-[0.65rem] font-semibold uppercase tracking-wide text-faint">
        {label}
      </p>
      <p className="mt-0.5 text-lg font-semibold">{value}</p>
    </div>
  );
}
