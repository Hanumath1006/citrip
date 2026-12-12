import { ImageResponse } from "next/og";
import { getSharedTrip } from "@/lib/trips";
import { CitripMark } from "@/components/brand/CitripMark";

/* Link preview for a shared trip: the city, the plan's title and its first
   few stops, so the card in a DM already shows what the day looks like. */

export const runtime = "nodejs";
export const alt = "A day out planned with Citrip";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function SharedTripImage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const it = await getSharedTrip(token);

  const city = it?.input.city ?? "";
  const title = it?.title ?? "A day out, planned with Citrip";
  const stops = (it?.days[0]?.stops ?? []).slice(0, 4);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0d0d0f",
          color: "white",
          padding: 64,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 600 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <CitripMark size={56} />
            <div style={{ fontSize: 36, fontWeight: 700 }}>Citrip</div>
          </div>
          {city && (
            <div
              style={{
                marginTop: 56,
                fontSize: 26,
                color: "#e8722c",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
            >
              {city}
            </div>
          )}
          <div
            style={{
              marginTop: 12,
              fontSize: 56,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1,
            }}
          >
            {title}
          </div>
          <div style={{ marginTop: "auto", fontSize: 24, color: "#b9b9c2" }}>
            Tap to see the full plan · citrip.app
          </div>
        </div>

        <div
          style={{
            marginLeft: "auto",
            width: 420,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 14,
          }}
        >
          {stops.map((s, i) => (
            <div
              key={`${s.order}-${s.name}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                background: i === 0 ? "#d45a1e" : "#1c1c21",
                borderRadius: 18,
                padding: "18px 22px",
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  background: i === 0 ? "white" : "#2c2c33",
                  color: i === 0 ? "#d45a1e" : "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 19,
                  fontWeight: 700,
                }}
              >
                {String(i + 1)}
              </div>
              <div style={{ display: "flex", flexDirection: "column", width: 300 }}>
                <div style={{ fontSize: 16, color: i === 0 ? "#fde3d3" : "#9a9aa3" }}>
                  {s.category || "Stop"}
                </div>
                <div
                  style={{
                    fontSize: 23,
                    fontWeight: 600,
                    marginTop: 2,
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                  }}
                >
                  {s.name}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
