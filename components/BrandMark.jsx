export default function BrandMark({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bl-gold" x1="10" y1="8" x2="62" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF9E6" />
          <stop offset="0.35" stopColor="#F2C66A" />
          <stop offset="1" stopColor="#A87322" />
        </linearGradient>
        <filter id="bl-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="0.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Depth disc — keeps mark readable on light fabric */}
      <circle className="brand-mark__glow" cx="36" cy="36" r="30" fill="rgba(28, 16, 6, 0.28)" />
      <circle className="brand-mark__bloom" cx="36" cy="36" r="26" fill="url(#bl-gold)" opacity="0" />

      <g className="brand-mark__orbit" filter="url(#bl-soft)">
        <circle cx="36" cy="36" r="27" stroke="url(#bl-gold)" strokeWidth="1.35" opacity="0.75" />
        <circle
          className="brand-mark__dashes"
          cx="36"
          cy="36"
          r="22.5"
          stroke="url(#bl-gold)"
          strokeWidth="1"
          opacity="0.55"
          strokeDasharray="2 2.8"
        />
      </g>

      <g className="brand-mark__ring">
        <ellipse
          cx="36"
          cy="42"
          rx="15.5"
          ry="10.5"
          stroke="url(#bl-gold)"
          strokeWidth="2.4"
        />
        <ellipse
          cx="36"
          cy="42"
          rx="11.2"
          ry="7"
          stroke="url(#bl-gold)"
          strokeWidth="1.2"
          opacity="0.75"
        />
        <path
          d="M29.2 32.8 C30.1 28.4 32.4 24.8 36 22.8 C39.6 24.8 41.9 28.4 42.8 32.8"
          stroke="url(#bl-gold)"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36 16.2 L42.4 24.2 L36 27.8 L29.6 24.2 Z"
          stroke="url(#bl-gold)"
          strokeWidth="1.7"
          strokeLinejoin="round"
          fill="url(#bl-gold)"
          fillOpacity="0.35"
        />
        <path d="M36 16.2 V27.8" stroke="url(#bl-gold)" strokeWidth="1.05" />
        <path d="M30.4 23.4 H41.6" stroke="url(#bl-gold)" strokeWidth="1" />
      </g>

      <path
        className="brand-mark__spark brand-mark__spark--a"
        d="M52 18.5 L53.4 21.2 L56.2 22.6 L53.4 24 L52 26.7 L50.6 24 L47.8 22.6 L50.6 21.2 Z"
        fill="url(#bl-gold)"
      />
      <path
        className="brand-mark__spark brand-mark__spark--b"
        d="M18.5 26 L19.2 27.4 L20.6 28.1 L19.2 28.8 L18.5 30.2 L17.8 28.8 L16.4 28.1 L17.8 27.4 Z"
        fill="url(#bl-gold)"
      />
      <path
        className="brand-mark__spark brand-mark__spark--c"
        d="M55 40 L55.7 41.4 L57.1 42.1 L55.7 42.8 L55 44.2 L54.3 42.8 L52.9 42.1 L54.3 41.4 Z"
        fill="url(#bl-gold)"
        opacity="0.85"
      />
    </svg>
  );
}
