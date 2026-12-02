/** Distant gnarled dead tree. Pure SVG, fills with currentColor. */
export function DeadTree({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path strokeWidth="16" d="M150 400 C146 340 154 300 148 250 C144 210 150 180 146 140" />
        <path strokeWidth="9" d="M148 250 C120 230 92 220 60 170" />
        <path strokeWidth="6" d="M92 220 C80 200 70 196 52 200" />
        <path strokeWidth="5" d="M70 190 C64 170 66 150 54 128" />
        <path strokeWidth="9" d="M149 210 C180 190 214 180 244 124" />
        <path strokeWidth="6" d="M214 182 C230 178 250 182 270 170" />
        <path strokeWidth="5" d="M232 150 C236 130 232 112 244 92" />
        <path strokeWidth="8" d="M146 140 C140 110 128 90 130 52" />
        <path strokeWidth="5" d="M134 84 C150 70 158 54 154 30" />
        <path strokeWidth="4" d="M130 64 C118 56 108 40 110 22" />
        <path strokeWidth="6" d="M148 300 C170 290 190 292 214 270" />
        <path strokeWidth="6" d="M150 320 C128 312 108 316 88 296" />
      </g>
    </svg>
  )
}

/** Gothic wrought-iron fence that tiles horizontally. */
export function IronFence({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="fence-pattern" width="44" height="120" patternUnits="userSpaceOnUse">
          <g fill="currentColor">
            <rect x="19" y="18" width="6" height="102" />
            <path d="M22 0 L29 18 L22 14 L15 18 Z" />
            <rect x="0" y="48" width="44" height="4" />
            <rect x="0" y="92" width="44" height="4" />
            <circle cx="22" cy="34" r="3.2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#fence-pattern)" />
    </svg>
  )
}
