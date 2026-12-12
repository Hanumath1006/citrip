/* Faint map texture behind the planner: topographic contours, a couple of
   streets and a dotted route between pins, echoing the folded-map logo.
   Purely decorative, so it is hidden from assistive tech and ignores clicks. */

export function MapBackdrop() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[640px] w-[1400px] -translate-x-1/2"
      viewBox="0 0 1400 640"
      fill="none"
    >
      <g stroke="#0d0d0f" strokeOpacity="0.055" strokeWidth="1.5">
        <path d="M-20 120 C180 60 320 180 520 120 S860 40 1060 110 S1320 170 1420 120" />
        <path d="M-20 170 C190 110 330 230 530 170 S870 90 1070 160 S1330 220 1420 170" />
        <path d="M-20 225 C200 165 340 285 540 225 S880 145 1080 215 S1340 275 1420 225" />
        <path d="M60 520 C160 440 300 470 330 400 S260 280 380 260 S560 330 520 430 S300 600 60 520Z" />
        <path d="M120 500 C190 450 280 470 300 415 S250 320 360 300 S500 350 470 430 S290 560 120 500Z" />
        <path d="M1040 560 C1110 470 1250 480 1290 400 S1240 300 1330 270 S1440 360 1420 470 S1180 640 1040 560Z" />
        <path d="M1100 540 C1150 480 1240 490 1270 430 S1250 350 1320 330 S1390 400 1380 470 S1200 600 1100 540Z" />
      </g>
      <g stroke="#0d0d0f" strokeOpacity="0.07" strokeWidth="6" strokeLinecap="round">
        <path d="M0 330 L1400 290" />
        <path d="M250 0 L210 640" />
        <path d="M1180 0 L1230 640" />
      </g>
      <path
        d="M150 410 C300 330 360 120 560 90 S980 160 1150 70"
        stroke="#e8722c"
        strokeOpacity="0.35"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="0.5 12"
      />
      <g fill="#e8722c" fillOpacity="0.45">
        <circle cx="150" cy="410" r="7" />
        <circle cx="1150" cy="70" r="9" />
      </g>
      <circle cx="560" cy="90" r="6" fill="#0d0d0f" fillOpacity="0.12" />
    </svg>
  );
}
