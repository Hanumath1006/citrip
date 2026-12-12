import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/** Serializable slice of the free-plan usage, passed down from the layout. */
export interface MeterUsage {
  limit: number;
  left: number;
  /** "Jan 1" */
  resets: string;
}

/**
 * Slim bar across the top of the app showing this month's free trips as
 * segments: one per trip, filled as they are used.
 */
export function FreePlanMeter({ usage }: { usage: MeterUsage }) {
  const used = usage.limit - usage.left;
  const out = usage.left === 0;

  return (
    <div className="border-b border-line bg-surface/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-2.5 text-xs sm:text-sm">
        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          Free plan
        </span>

        <div
          className="flex items-center gap-1"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={usage.limit}
          aria-valuenow={used}
          aria-label={`${used} of ${usage.limit} free trips used this month`}
        >
          {Array.from({ length: usage.limit }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 w-7 rounded-full sm:w-9",
                i < used ? "bg-brand" : "bg-line"
              )}
            />
          ))}
        </div>

        <span className={cn("text-muted", out && "font-medium text-ink")}>
          {out
            ? `All ${usage.limit} free trips used — more on ${usage.resets}`
            : `${usage.left} of ${usage.limit} trips left this month`}
        </span>

        {!out && (
          <span className="hidden text-faint sm:inline">· resets {usage.resets}</span>
        )}

        {out && (
          <Link href="/trips" className="ml-auto font-medium text-brand hover:underline">
            View saved trips
          </Link>
        )}
      </div>
    </div>
  );
}
