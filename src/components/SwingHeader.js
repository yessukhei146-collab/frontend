// components/SwingHeader.jsx
export default function SwingHeader() {
  return (
    <header className="relative flex min-h-[220px] items-end justify-between gap-4 pt-2">
      <div>
        <h1 className="m-0 mb-1.5 font-[family-name:var(--font-serif)] text-[clamp(2.6rem,8vw,4.4rem)] font-normal italic leading-none tracking-[-0.01em]">
          Swing
        </h1>
        <p className="m-0 font-[family-name:var(--font-serif)] text-[1.2rem] italic text-[var(--soft)]">
          Keep track of what you’re watching.
        </p>
        <div
          className="mt-4 flex max-w-[260px] items-center gap-2.5"
          aria-hidden="true"
        >
          <i className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent" />
          <b className="h-[7px] w-[7px] rotate-45 bg-[var(--gold)]" />
          <i className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent" />
        </div>
      </div>

      <svg
        className="pointer-events-none absolute top-0 right-1 h-[210px] w-[150px] overflow-visible"
        viewBox="0 0 150 210"
        aria-hidden="true"
      >
        <g>
          <ellipse
            cx="14"
            cy="6"
            rx="26"
            ry="9"
            fill="#4d6640"
            transform="rotate(-22 14 6)"
          />
          <ellipse
            cx="46"
            cy="2"
            rx="24"
            ry="8"
            fill="#7f9a63"
            transform="rotate(12 46 2)"
          />
          <ellipse
            cx="78"
            cy="6"
            rx="22"
            ry="8"
            fill="#a3b57d"
            transform="rotate(-8 78 6)"
          />
          <ellipse
            cx="108"
            cy="2"
            rx="24"
            ry="9"
            fill="#5f7a4e"
            transform="rotate(18 108 2)"
          />
          <ellipse
            cx="138"
            cy="8"
            rx="22"
            ry="8"
            fill="#8aa56b"
            transform="rotate(-18 138 8)"
          />
          <ellipse
            cx="28"
            cy="18"
            rx="16"
            ry="6"
            fill="#8aa56b"
            transform="rotate(30 28 18)"
          />
          <ellipse
            cx="124"
            cy="20"
            rx="15"
            ry="6"
            fill="#4d6640"
            transform="rotate(-30 124 20)"
          />
        </g>
        <g className="swing-rig">
          <line
            x1="40"
            y1="0"
            x2="50"
            y2="150"
            stroke="var(--soft)"
            strokeWidth="1.5"
          />
          <line
            x1="110"
            y1="0"
            x2="100"
            y2="150"
            stroke="var(--soft)"
            strokeWidth="1.5"
          />
          <rect
            x="42"
            y="148"
            width="66"
            height="5"
            rx="2"
            fill="var(--gold)"
          />
          <path
            d="M54 148 Q75 98 96 148 Q108 188 75 196 Q42 188 54 148Z"
            fill="var(--rose)"
          />
          <circle cx="75" cy="106" r="9" fill="var(--rose-d)" />
        </g>
      </svg>
    </header>
  );
}
