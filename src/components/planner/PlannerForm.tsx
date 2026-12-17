"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CityInput } from "@/components/planner/CityInput";
import {
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  Wallet,
  Users,
  Route,
  Coffee,
  UtensilsCrossed,
  Landmark,
  Palette,
  Martini,
  Music,
  Mountain,
  ShoppingBag,
  Trophy,
  Castle,
  Sunset,
  Gem,
  Footprints,
  Car,
  CarTaxiFront,
  TramFront,
  type LucideIcon,
} from "lucide-react";
import {
  INTERESTS,
  BUDGET_LABELS,
  TRANSPORT_LABELS,
  type Budget,
  type Transport,
  type TravelStyle,
  type PlannerInput,
  MAX_TRIP_DAYS,
  requestedDayCount,
} from "@/lib/types";
import { Label, Input, Select, Pill } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { saveInput, loadInput, clearResult } from "@/lib/plannerSession";
import { WeatherPeek } from "@/components/planner/WeatherPeek";
import { cn } from "@/lib/utils";

const TRANSPORTS: Transport[] = ["walking", "driving", "uber", "public"];

const TRANSPORT_ICONS: Record<Transport, LucideIcon> = {
  walking: Footprints,
  driving: Car,
  uber: CarTaxiFront,
  public: TramFront,
};

/* Icons are UI only: the interest strings themselves go to the planner
   unchanged, so an interest without an icon here simply renders bare. */
const INTEREST_ICONS: Record<string, LucideIcon> = {
  Coffee: Coffee,
  "Food & Dining": UtensilsCrossed,
  Museums: Landmark,
  "Art & Galleries": Palette,
  Nightlife: Martini,
  "Live Music": Music,
  "Hiking & Nature": Mountain,
  Shopping: ShoppingBag,
  Sports: Trophy,
  History: Castle,
  "Rooftops & Views": Sunset,
  "Hidden Gems": Gem,
};

/** One-tap starting points for people who arrive without a city in mind. */
const POPULAR_CITIES = [
  { name: "Austin", emoji: "🎸" },
  { name: "Dallas", emoji: "🤠" },
  { name: "New York", emoji: "🗽" },
  { name: "Chicago", emoji: "🌆" },
  { name: "Paris", emoji: "🥐" },
  { name: "Tokyo", emoji: "🗼" },
];

/* Planner labels read as friendly questions rather than shouty form fields. */
const QUESTION = "normal-case tracking-normal text-sm font-medium text-ink-soft";
const ICON_PILL = "inline-flex items-center gap-1.5";

export function PlannerForm({
  defaults,
  prefillFromSession = false,
  blockedReason = null,
  guest = false,
}: {
  defaults?: Partial<PlannerInput> & { city?: string };
  /**
   * Restore the inputs from the last generated plan instead of the profile
   * defaults. Set when arriving from an itinerary's Edit button, so the form
   * opens on exactly what produced that plan rather than a blank slate.
   */
  prefillFromSession?: boolean;
  /** Set when the free plan is used up; shown instead of planning. */
  blockedReason?: React.ReactNode;
  /** Trying Citrip without an account: single-day plans only. */
  guest?: boolean;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);

  const [city, setCity] = useState(defaults?.city ?? "");
  const [date, setDate] = useState(defaults?.date ?? today);
  const [endDate, setEndDate] = useState(
    defaults?.endDate ?? defaults?.date ?? today
  );
  const [timeStart, setTimeStart] = useState(defaults?.timeStart ?? "14:00");
  const [timeEnd, setTimeEnd] = useState(defaults?.timeEnd ?? "20:00");
  const [budget, setBudget] = useState<Budget>(defaults?.budget ?? "moderate");
  const [travelStyle, setTravelStyle] = useState<TravelStyle>(
    defaults?.travelStyle ?? "couple"
  );
  const [transport, setTransport] = useState<Transport>(
    defaults?.transport ?? "walking"
  );
  const [interests, setInterests] = useState<string[]>(
    defaults?.interests ?? ["Coffee", "Food & Dining"]
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // sessionStorage is unavailable while rendering on the server, so the
  // restore happens after mount rather than in the initial state. The form
  // is briefly seeded with the profile defaults, which is the correct
  // fallback anyway if there is nothing stored to restore.
  useEffect(() => {
    if (!prefillFromSession) return;
    const saved = loadInput();
    if (!saved) return;

    setCity(saved.city);
    setDate(saved.date);
    setEndDate(saved.endDate || saved.date);
    setTimeStart(saved.timeStart);
    setTimeEnd(saved.timeEnd);
    setBudget(saved.budget);
    setTravelStyle(saved.travelStyle);
    setTransport(saved.transport);
    setInterests(saved.interests ?? []);
  }, [prefillFromSession]);

  // Guests get a single day; their end date is pinned to the start.
  const lastDay = guest ? date : endDate;
  const dayCount = requestedDayCount(date, lastDay);
  const multiDay = dayCount > 1;

  /** Keep the range coherent: moving the start past the end drags the end with it. */
  function changeStart(next: string) {
    setDate(next);
    if (endDate < next) setEndDate(next);
  }

  function toggleInterest(i: string) {
    setInterests((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!city.trim()) return setError("Please enter a city.");
    if (timeEnd <= timeStart)
      return setError("End time must be after start time.");
    if (endDate < date)
      return setError("The end date can't be before the start date.");
    if (dayCount > MAX_TRIP_DAYS)
      return setError(
        `Trips are limited to ${MAX_TRIP_DAYS} days for now — try a shorter range.`
      );

    const input: PlannerInput = {
      city: city.trim(),
      date,
      endDate: lastDay,
      timeStart,
      timeEnd,
      budget,
      travelStyle,
      transport,
      interests,
    };
    setSubmitting(true);
    saveInput(input);
    clearResult();
    router.push("/plan/result");
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      {/* Where */}
      <div className="space-y-2">
        <Label className={QUESTION}>
          <MapPin className="h-4 w-4 text-brand" /> Where are we headed?
        </Label>
        <CityInput
          value={city}
          onChange={setCity}
          placeholder="Type any city — Barcelona, Dallas, Tokyo…"
        />
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="mr-1 text-xs text-faint">Popular:</span>
          {POPULAR_CITIES.map((c) => {
            const picked = city.trim().toLowerCase() === c.name.toLowerCase();
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => setCity(c.name)}
                aria-pressed={picked}
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded-[var(--radius-pill)] border px-2.5 text-xs font-medium transition",
                  picked
                    ? "border-brand/40 bg-brand-soft text-brand"
                    : "border-line bg-surface-raised text-ink-soft hover:border-brand/40 hover:bg-brand-soft/60"
                )}
              >
                <span aria-hidden="true">{c.emoji}</span>
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dates + time */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className={QUESTION}>
            <Calendar className="h-4 w-4 text-brand" /> When are you going?
          </Label>
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={date}
              min={today}
              onChange={(e) => changeStart(e.target.value)}
              aria-label="First day"
            />
            <span className="text-faint">—</span>
            <Input
              type="date"
              value={lastDay}
              min={date}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={guest}
              aria-label="Last day"
            />
          </div>
          <p className="text-xs text-faint">
            {guest
              ? "Your free preview is a single day. Sign up free to plan multi-day trips."
              : multiDay
              ? `${dayCount}-day trip — you'll get a plan for each day.`
              : "Same day for a single outing, or pick a later end date for a trip."}
          </p>
          <WeatherPeek city={city} date={date} endDate={lastDay} />
        </div>
        <div className="space-y-2">
          <Label className={QUESTION}>
            <Clock className="h-4 w-4 text-brand" />{" "}
            {multiDay ? "When are you free each day?" : "When are you free?"}
          </Label>
          <div className="flex items-center gap-2">
            <Input
              type="time"
              value={timeStart}
              onChange={(e) => setTimeStart(e.target.value)}
            />
            <span className="text-faint">—</span>
            <Input
              type="time"
              value={timeEnd}
              onChange={(e) => setTimeEnd(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Budget + travel style */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className={QUESTION}>
            <Wallet className="h-4 w-4 text-brand" /> What&apos;s the budget?
          </Label>
          <Select
            value={budget}
            onChange={(e) => setBudget(e.target.value as Budget)}
          >
            {(Object.keys(BUDGET_LABELS) as Budget[]).map((b) => (
              <option key={b} value={b}>
                {BUDGET_LABELS[b]}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label className={QUESTION}>
            <Users className="h-4 w-4 text-brand" /> Who&apos;s coming?
          </Label>
          <Select
            value={travelStyle}
            onChange={(e) => setTravelStyle(e.target.value as TravelStyle)}
          >
            <option value="solo">Solo</option>
            <option value="couple">Couple</option>
            <option value="family">Family</option>
            <option value="friends">Friends</option>
          </Select>
        </div>
      </div>

      {/* Getting around */}
      <div className="space-y-2.5">
        <Label className={QUESTION}>
          <Route className="h-4 w-4 text-brand" /> How are you getting around?
        </Label>
        <div className="flex flex-wrap gap-2">
          {TRANSPORTS.map((t) => {
            const Icon = TRANSPORT_ICONS[t];
            return (
              <Pill
                key={t}
                active={transport === t}
                onClick={() => setTransport(t)}
                className={ICON_PILL}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {TRANSPORT_LABELS[t]}
              </Pill>
            );
          })}
        </div>
      </div>

      {/* Interests */}
      <div className="space-y-2.5">
        <Label className={QUESTION}>
          <Sparkles className="h-4 w-4 text-brand" /> What&apos;s your vibe?
        </Label>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => {
            const Icon = INTEREST_ICONS[i];
            return (
              <Pill
                key={i}
                active={interests.includes(i)}
                onClick={() => toggleInterest(i)}
                className={ICON_PILL}
              >
                {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                {i}
              </Pill>
            );
          })}
        </div>
      </div>

      {/* The live region stays mounted so screen readers are already watching
          it when an error appears; one inserted with its text isn't announced. */}
      {blockedReason && (
        <p className="rounded-xl bg-brand-soft px-4 py-3 text-sm text-ink-soft">
          {blockedReason}
        </p>
      )}

      <div aria-live="polite">
        {error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>

      <div className={cn("flex justify-end pt-2")}>
        <Button type="submit" size="lg" disabled={submitting || Boolean(blockedReason)}>
          {submitting
            ? "Mapping your day…"
            : multiDay
              ? `Plan my ${dayCount}-day trip`
              : "Plan my day out"}
          {!submitting && <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
    </form>
  );
}
