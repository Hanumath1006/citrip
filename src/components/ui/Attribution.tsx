import { parsePhotoCredit } from "@/lib/photoCredit";
import { cn } from "@/lib/utils";

/**
 * Photographer credit, overlaid on the bottom-right of a place photo.
 * Renders nothing for photos saved before credits were captured.
 *
 * `z-20` keeps the link clickable on cards that use a stretched-link
 * overlay (TripCard's sits at z-10).
 */
export function PhotoCredit({
  photoUrl,
  className,
}: {
  photoUrl: string | null | undefined;
  className?: string;
}) {
  const credit = parsePhotoCredit(photoUrl);
  if (!credit) return null;

  const cls = cn(
    "absolute bottom-1.5 right-1.5 z-20 max-w-[70%] truncate rounded bg-black/55 px-1.5 py-0.5 text-[0.625rem] leading-tight text-white/90",
    className
  );

  return credit.href ? (
    <a
      href={credit.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(cls, "hover:text-white hover:underline")}
    >
      Photo: {credit.name}
    </a>
  ) : (
    <span className={cls}>Photo: {credit.name}</span>
  );
}

/**
 * Data-source credit line. Google's Places terms require a "Google Maps"
 * attribution wherever its content appears off a Google map, and
 * OpenWeather's free tier asks for a credit too.
 */
export function DataAttribution({
  google = false,
  weather = false,
  className,
}: {
  google?: boolean;
  weather?: boolean;
  className?: string;
}) {
  if (!google && !weather) return null;
  return (
    <p className={cn("text-xs text-faint", className)}>
      {google && (
        <>
          Places &amp; photos:{" "}
          <span className="font-medium text-muted">Google Maps</span>
        </>
      )}
      {google && weather && <span aria-hidden> · </span>}
      {weather && (
        <>
          Weather:{" "}
          <a
            href="https://openweathermap.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-muted hover:underline"
          >
            OpenWeather
          </a>
        </>
      )}
    </p>
  );
}
