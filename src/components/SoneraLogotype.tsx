interface SoneraLogotypeProps {
  className?: string;
}

/**
 * Custom architectural geometric English logotype for SONERA.
 * Always renders left-to-right regardless of document RTL direction.
 */
export function SoneraLogotype({ className = 'h-[18px] w-auto' }: SoneraLogotypeProps) {
  return (
    <svg
      viewBox="0 0 176 24"
      fill="none"
      role="img"
      aria-label="SONERA"
      className={`block text-[#141413] ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <g stroke="currentColor" strokeWidth="2.3" strokeLinecap="square" strokeLinejoin="miter" strokeMiterlimit="2.5">
        {/* S */}
        <path d="M 18 6.8 C 18 4.8 15.6 4 11 4 C 6.2 4 3.5 5.3 3.5 7.7 C 3.5 10.4 6.2 11.3 10.8 12 C 15.6 12.7 18.2 13.7 18.2 16.3 C 18.2 18.8 15.4 20 10.5 20 C 5.8 20 3.2 18.8 3.2 16.8" />

        {/* O */}
        <ellipse cx="40.5" cy="12" rx="8.1" ry="8" />

        {/* N */}
        <path d="M 63 20 V 4 L 78 20 V 4" />

        {/* E — architectural detached middle bar */}
        <path d="M 106 4 H 92 V 20 H 106" />
        <path d="M 96.2 12 H 104.2" />

        {/* R */}
        <path d="M 120 20 V 4 H 129.2 C 133.4 4 135.8 5.9 135.8 8.6 C 135.8 11.3 133.4 13 129 13 H 120" />
        <path d="M 128.4 13 L 136 20" />

        {/* A — echoes the detached bar from E */}
        <path d="M 147.8 20 L 155.8 5.3 L 163.8 20" />
        <path d="M 152.6 14.3 H 159" />
      </g>

      {/* Signature deep-forest tailoring mark */}
      <rect x="169.5" y="18" width="3.2" height="3.2" fill="#1E3A34" />
    </svg>
  );
}
