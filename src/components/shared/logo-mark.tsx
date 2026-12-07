/** COSISS mark: four quadrants with </>, monitor, network, and cloud inside a gold ring,
 *  matching the official CoSISS seal. Decorative when next to the word "COSISS". */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="cosiss-disc">
          <circle cx="20" cy="20" r="14.5" />
        </clipPath>
      </defs>
      <circle cx="20" cy="20" r="19" style={{ fill: "var(--brand-white)" }} />
      <g clipPath="url(#cosiss-disc)">
        <rect x="5.5" y="5.5" width="14.5" height="14.5" style={{ fill: "var(--brand-frost)" }} />
        <rect x="20" y="5.5" width="14.5" height="14.5" style={{ fill: "var(--brand-royal-deep)" }} />
        <rect x="20" y="20" width="14.5" height="14.5" style={{ fill: "var(--brand-frost)" }} />
        <rect x="5.5" y="20" width="14.5" height="14.5" style={{ fill: "var(--brand-royal-deep)" }} />
      </g>
      {/* </> */}
      <path
        d="M12.2 12.2 L9.8 14 L12.2 15.8 M15.6 12.2 L18 14 L15.6 15.8 M14.4 11.4 L13.4 16.6"
        fill="none"
        style={{ stroke: "var(--brand-navy)" }}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Monitor */}
      <rect x="22.8" y="11" width="7" height="4.6" rx="0.8" fill="none" style={{ stroke: "var(--brand-gold)" }} strokeWidth="1.3" />
      <path d="M26.3 15.6 V17.2 M24.4 17.2 H28.2" fill="none" style={{ stroke: "var(--brand-gold)" }} strokeWidth="1.3" strokeLinecap="round" />
      {/* Network */}
      <path d="M23.5 27.6 L26 23.8 L29 26.2 L26.4 28.8 Z" fill="none" style={{ stroke: "var(--brand-royal-deep)" }} strokeWidth="1.15" strokeLinejoin="round" />
      {/* Cloud */}
      <path
        d="M11 28.5 C9 28.5 8.8 25.5 11.2 25.2 C11.5 23 14.8 22.6 15.7 24.8 C18 24.4 18.4 28.5 16 28.5 Z"
        style={{ fill: "var(--brand-gold)" }}
      />
      <circle cx="20" cy="20" r="16.5" fill="none" style={{ stroke: "var(--brand-gold)" }} strokeWidth="1.8" />
      <circle cx="20" cy="20" r="19" fill="none" style={{ stroke: "var(--brand-gold)" }} strokeWidth="1.4" />
    </svg>
  );
}
