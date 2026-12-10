import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Map as MapIcon,
  Receipt,
  Users,
  Info,
} from "lucide-react";
import { adminDb } from "@/lib/admin/auth";
import {
  ADMIN_TIMEZONE,
  dayKeyInTz,
  getDayReport,
  type DayGeneration,
} from "@/lib/admin/queries";
import { formatUsd, PROVIDER_META, type Provider } from "@/lib/usage/pricing";
import { duration } from "@/lib/admin/format";
import {
  PageHeader,
  Panel,
  StatCard,
  NoData,
  Avatar,
} from "@/components/admin/primitives";

export const metadata = { title: "Today — Citrip admin" };
export const dynamic = "force-dynamic";

const PROVIDERS = Object.keys(PROVIDER_META) as Provider[];

function shiftDay(day: string, by: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + by)).toISOString().slice(0, 10);
}

function dayLabel(day: string, today: string): string {
  if (day === today) return "Today";
  if (day === shiftDay(today, -1)) return "Yesterday";
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function clock(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: ADMIN_TIMEZONE,
  });
}

/** Cost cell with the call count underneath, blank when the service wasn't used. */
function CostCell({ cost, calls }: { cost: number; calls: number }) {
  if (!calls) return <span className="text-faint">—</span>;
  return (
    <span className="flex flex-col items-end leading-tight">
      <span className="tabular-nums">{formatUsd(cost, { precise: true })}</span>
      <span className="text-[0.7rem] text-faint tabular-nums">
        {calls} call{calls === 1 ? "" : "s"}
      </span>
    </span>
  );
}

function GenerationRow({ g }: { g: DayGeneration }) {
  const person = g.userName || g.userEmail || "Deleted user";
  return (
    <tr className="border-b border-line-soft align-top last:border-0">
      <td className="whitespace-nowrap px-5 py-3 tabular-nums text-muted">
        {clock(g.createdAt)}
      </td>
      <td className="px-3 py-3">
        {g.userId ? (
          <Link
            href={`/admin/users/${g.userId}`}
            className="flex min-w-0 items-center gap-2.5 hover:underline"
          >
            <Avatar name={g.userName ?? ""} email={g.userEmail ?? ""} src={g.avatarUrl} size={28} />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-medium">{person}</span>
              {g.userName && g.userEmail && (
                <span className="block truncate text-xs text-faint">{g.userEmail}</span>
              )}
            </span>
          </Link>
        ) : (
          <span className="text-muted">{person}</span>
        )}
      </td>
      <td className="px-3 py-3">
        <span className="block font-medium">{g.city}</span>
        <span className="block text-xs text-faint">
          {g.dayCount} day{g.dayCount === 1 ? "" : "s"}
          {g.stopCount != null && ` · ${g.stopCount} stops`}
          {g.transport && ` · ${g.transport}`}
          {g.refined && " · refinement"}
        </span>
      </td>
      <td className="px-3 py-3">
        {g.ok ? (
          <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
            OK
          </span>
        ) : (
          <span
            title={g.error ?? undefined}
            className="inline-flex max-w-[220px] flex-col rounded-lg bg-rose-50 px-2 py-1 text-xs text-rose-700"
          >
            <span className="font-medium">Failed</span>
            {g.error && <span className="line-clamp-2 break-words">{g.error}</span>}
          </span>
        )}
      </td>
      <td className="px-3 py-3 text-right tabular-nums text-muted">
        {duration(g.durationMs)}
      </td>
      {PROVIDERS.map((p) => (
        <td key={p} className="px-3 py-3 text-right">
          <CostCell cost={g.byProvider[p].cost} calls={g.byProvider[p].calls} />
        </td>
      ))}
      <td className="px-5 py-3 text-right font-semibold tabular-nums">
        {formatUsd(g.cost, { precise: true })}
      </td>
    </tr>
  );
}

export default async function AdminTodayPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const { day: requested } = await searchParams;
  const today = dayKeyInTz(new Date());
  const day =
    requested && /^\d{4}-\d{2}-\d{2}$/.test(requested) && requested <= today
      ? requested
      : today;

  const db = await adminDb();
  const r = await getDayReport(db, day);
  const isToday = day === today;

  const nav = (
    <div className="flex items-center gap-2">
      <Link
        href={`/admin/today?day=${shiftDay(day, -1)}`}
        className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface text-muted hover:text-ink"
        aria-label="Previous day"
      >
        <ChevronLeft className="h-4 w-4" />
      </Link>
      {!isToday && (
        <Link
          href="/admin/today"
          className="flex h-9 items-center rounded-xl border border-line bg-surface px-3 text-sm font-medium text-ink-soft hover:text-ink"
        >
          Today
        </Link>
      )}
      {isToday ? (
        <span className="grid h-9 w-9 place-items-center rounded-xl border border-line-soft text-line">
          <ChevronRight className="h-4 w-4" />
        </span>
      ) : (
        <Link
          href={`/admin/today?day=${shiftDay(day, 1)}`}
          className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface text-muted hover:text-ink"
          aria-label="Next day"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-8 lg:px-8">
      <PageHeader
        title={isToday ? "Generated today" : `Generated · ${dayLabel(day, today)}`}
        subtitle={`Every itinerary request on ${day} and what it cost, newest first. Times in ${r.timezone.replace("_", " ")}.`}
        action={nav}
      />

      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={MapIcon}
          label="Itineraries"
          value={r.generations.length}
          hint={`${r.succeeded} ok · ${r.failed} failed · ${r.refinements} refinements`}
          tone="brand"
        />
        <StatCard
          icon={DollarSign}
          label="Spend"
          value={formatUsd(r.totalCost)}
          hint={`Trips ${formatUsd(r.generationCost)} · photos ${formatUsd(r.standaloneCost)}`}
          tone="accent"
        />
        <StatCard
          icon={Receipt}
          label="Average per itinerary"
          value={formatUsd(r.avgCostPerTrip, { precise: true })}
          hint="Successful requests only"
          tone="green"
        />
        <StatCard
          icon={Users}
          label="People"
          value={r.people}
          hint={`${r.photoViews} photo loads`}
          tone="blue"
        />
      </div>

      {/* ── Per service ───────────────────────────────────── */}
      <Panel title="By service" meta={dayLabel(day, today)} className="mt-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PROVIDERS.map((p) => (
            <div key={p} className="rounded-xl border border-line-soft p-3">
              <span className="flex items-center gap-2 text-xs text-muted">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: PROVIDER_META[p].tint }}
                />
                {PROVIDER_META[p].label}
              </span>
              <span className="mt-1.5 block text-lg font-semibold tabular-nums">
                {formatUsd(r.byProvider[p].cost)}
              </span>
              <span className="block text-xs text-faint tabular-nums">
                {r.byProvider[p].calls} calls · {r.byProvider[p].units} billable units
              </span>
            </div>
          ))}
        </div>
      </Panel>

      {/* ── Every generation ──────────────────────────────── */}
      <Panel
        title="Itineraries"
        meta={`${r.generations.length} request${r.generations.length === 1 ? "" : "s"}`}
        className="mt-6"
        bodyClassName="px-0 py-0"
      >
        {r.generations.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-sm">
              <thead>
                <tr className="border-y border-line text-left text-xs text-faint">
                  <th className="px-5 py-2.5 font-medium">Time</th>
                  <th className="px-3 py-2.5 font-medium">Person</th>
                  <th className="px-3 py-2.5 font-medium">Trip</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 text-right font-medium">Took</th>
                  {PROVIDERS.map((p) => (
                    <th key={p} className="px-3 py-2.5 text-right font-medium">
                      {PROVIDER_META[p].label}
                    </th>
                  ))}
                  <th className="px-5 py-2.5 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {r.generations.map((g) => (
                  <GenerationRow key={g.id} g={g} />
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-line">
                  <td colSpan={5} className="px-5 py-3 font-semibold">
                    Itinerary total
                  </td>
                  {PROVIDERS.map((p) => {
                    const sum = r.generations.reduce(
                      (s, g) => s + g.byProvider[p].cost,
                      0
                    );
                    return (
                      <td key={p} className="px-3 py-3 text-right font-semibold tabular-nums">
                        {formatUsd(sum)}
                      </td>
                    );
                  })}
                  <td className="px-5 py-3 text-right font-semibold tabular-nums">
                    {formatUsd(r.generationCost)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <NoData>No itineraries were generated {isToday ? "yet today" : "on this day"}.</NoData>
        )}
      </Panel>

      <div className="mt-6 flex items-start gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        <p className="leading-relaxed text-muted">
          Costs are list prices before Google&apos;s free monthly allowance, so
          your real bill is lower at small volumes. Photos are billed when
          someone opens a trip rather than when it is generated, so they appear
          in the day&apos;s spend but not against a single itinerary. The
          Usage &amp; Costs page counts days in UTC; this page uses{" "}
          {r.timezone.replace("_", " ")}.
        </p>
      </div>
    </div>
  );
}
