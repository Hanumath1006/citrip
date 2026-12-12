/* The Citrip mark: a folded map with the day's route dotted across it.
   Plain SVG with no hooks or Tailwind, so the same drawing works in the UI,
   in the static favicon and inside next/og ImageResponse (icons, OG card). */

export const MARK_COLORS = {
  paper: "#fce9dc",
  ink: "#0d0d0f",
  route: "#e8722c",
} as const;

/* Route stops between the start ring and the destination, kept clear of
   the two fold lines (x = 40 and x = 60) so none is cut in half. */
const ROUTE_DOTS = [
  [34.5, 56.5],
  [46, 53.5],
  [54, 53],
  [65.5, 48.5],
] as const;

export function CitripMark({
  size,
  radius = 22,
  scale = 1,
  className,
}: {
  /** Pixel size; omit to size it with className instead. */
  size?: number;
  /** Corner radius in a 100-unit box. Use 0 for full-bleed app icons. */
  radius?: number;
  /** Shrink the map inside the tile, e.g. 0.88 to stay in the maskable safe zone. */
  scale?: number;
  className?: string;
}) {
  const { paper, ink, route } = MARK_COLORS;
  const offset = (100 - 100 * scale) / 2;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <rect width="100" height="100" rx={radius} fill={paper} />
      <g transform={`translate(${offset} ${offset}) scale(${scale})`}>
        <path d="M20 28 L40 22 L60 28 L80 22 L80 72 L60 78 L40 72 L20 78Z" fill={ink} />
        <path d="M40 22 V72 M60 28 V78" stroke={paper} strokeWidth="3.5" />
        {/* Dots rather than a dashed stroke, so every renderer spaces them evenly. */}
        {ROUTE_DOTS.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="2.8" fill={route} />
        ))}
        <circle cx="29" cy="64" r="4" fill={paper} />
        <circle cx="70" cy="38" r="6" fill={route} />
      </g>
    </svg>
  );
}
