export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="vt-teal" x1="8" y1="24" x2="34" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#12E7BC" />
          <stop offset="1" stopColor="#05A98B" />
        </linearGradient>
        <linearGradient id="vt-pink" x1="56" y1="24" x2="30" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF3C86" />
          <stop offset="1" stopColor="#D3145A" />
        </linearGradient>
      </defs>
      {/* two figures leaning into a shared V */}
      <path
        d="M14.5 27.5 L25 27.5 L33.5 53 L24.5 58 L10.5 36.5 Z"
        fill="url(#vt-teal)"
        stroke="url(#vt-teal)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M49.5 27.5 L39 27.5 L30.5 53 L39.5 58 L53.5 36.5 Z"
        fill="url(#vt-pink)"
        stroke="url(#vt-pink)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="18" r="7.5" fill="#12E7BC" />
      <circle cx="45" cy="18" r="7.5" fill="#FF3C86" />
      <path
        d="M32 4.5l2.9 6.2 6.8.85-5 4.8 1.28 6.8L32 19.9l-5.98 3.25 1.28-6.8-5-4.8 6.8-.85z"
        fill="#FFC629"
      />
    </svg>
  );
}

export function Brand({ size = 34, suffix }: { size?: number; suffix?: string }) {
  return (
    <span className="brand">
      <LogoMark size={size} />
      <span>
        VOLUN<em>TEEN</em>
        {suffix ? (
          <>
            {" "}
            <b style={{ fontSize: "0.62em", opacity: 0.75, letterSpacing: "0.1em" }}>{suffix}</b>
          </>
        ) : null}
      </span>
    </span>
  );
}
