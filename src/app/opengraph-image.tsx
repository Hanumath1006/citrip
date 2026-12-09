import { ImageResponse } from "next/og";

/* The card shown when a Citrip link is shared in Instagram DMs, iMessage,
   WhatsApp, X and so on. Drawn in code so it stays in step with the brand. */

export const alt = "Citrip — your AI city companion";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const stops = [
  { time: "9:30 AM", name: "Coffee & pastries", tag: "Café" },
  { time: "11:00 AM", name: "Old town walking loop", tag: "Sights" },
  { time: "1:15 PM", name: "Street-food market", tag: "Lunch" },
  { time: "4:00 PM", name: "Sunset viewpoint", tag: "Outdoors" },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0d0d0f",
          color: "white",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 600 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: "#6d5efc",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg viewBox="0 0 24 24" width="38" height="38" fill="none">
                <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.6" />
                <path d="M15.5 8.5 13 13l-4.5 2.5L11 11l4.5-2.5Z" fill="white" />
              </svg>
            </div>
            <div style={{ fontSize: 44, fontWeight: 700 }}>Citrip</div>
          </div>

          <div
            style={{
              marginTop: 64,
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -1.5,
            }}
          >
            Your whole day out, planned in seconds.
          </div>
          <div style={{ marginTop: 28, fontSize: 28, color: "#b9b9c2", lineHeight: 1.4 }}>
            Real places, the best route, opening hours and weather — in one plan.
          </div>
          <div
            style={{
              marginTop: "auto",
              fontSize: 26,
              color: "#e8722c",
              fontWeight: 600,
            }}
          >
            citrip.app
          </div>
        </div>

        <div
          style={{
            marginLeft: "auto",
            width: 400,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 16,
          }}
        >
          {stops.map((s, i) => (
            <div
              key={s.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                background: i === 0 ? "#6d5efc" : "#1c1c21",
                borderRadius: 20,
                padding: "20px 24px",
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 999,
                  background: i === 0 ? "white" : "#2c2c33",
                  color: i === 0 ? "#6d5efc" : "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {i + 1}
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 18, color: i === 0 ? "#e4e0ff" : "#9a9aa3" }}>
                  {`${s.time} · ${s.tag}`}
                </div>
                <div style={{ fontSize: 24, fontWeight: 600, marginTop: 2 }}>{s.name}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
