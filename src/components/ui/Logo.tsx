import Link from "next/link";
import { cn } from "@/lib/utils";
import { CitripMark } from "@/components/brand/CitripMark";

/** The Citrip folded-map mark + wordmark. */
export function Logo({
  href = "/",
  showTagline = false,
  onDark = false,
  hideWordmark = false,
  className,
}: {
  href?: string;
  showTagline?: boolean;
  /** Reverse the mark out of a dark surface, e.g. the sidebar rail. */
  onDark?: boolean;
  /**
   * Fade out the text and let the mark stand alone, for the collapsed
   * sidebar rail. The words stay in the DOM so screen readers still get the
   * name, and so widening the rail animates rather than popping.
   */
  hideWordmark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("flex min-w-0 items-center gap-2.5", className)}
    >
      <CitripMark className="h-9 w-9 shrink-0" />
      <span
        className={cn(
          "min-w-0 leading-tight transition-opacity duration-200",
          hideWordmark && "pointer-events-none opacity-0"
        )}
      >
        <span
          className={cn(
            "block truncate text-[0.95rem] font-semibold tracking-tight",
            onDark ? "text-white" : "text-ink"
          )}
        >
          Citrip
        </span>
        {showTagline && (
          <span
            className={cn(
              "block truncate text-[0.7rem]",
              onDark ? "text-white/50" : "text-faint"
            )}
          >
            Your AI city companion
          </span>
        )}
      </span>
    </Link>
  );
}
