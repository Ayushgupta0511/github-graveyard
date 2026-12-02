/** Seamlessly tiling SVG backdrops. Each fills its CSS box via an SVG <pattern>. */

export function HillsFar({ id }: { id: string }) {
  return (
    <svg className="art" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id={id} width="900" height="260" patternUnits="userSpaceOnUse">
          <path d="M0 170 C150 90 300 130 450 160 C600 190 750 80 900 170 V260 H0 Z" fill="#1a0f3a" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

export function HillsNear({ id }: { id: string }) {
  return (
    <svg className="art" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id={id} width="700" height="260" patternUnits="userSpaceOnUse">
          <path d="M0 190 C120 140 260 110 350 150 C470 200 600 130 700 190 V260 H0 Z" fill="#120a2a" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

export function TreeLine({ id }: { id: string }) {
  return (
    <svg className="art" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <symbol id={`${id}-tree`} viewBox="0 0 120 220" overflow="visible">
          <g fill="none" stroke="#08030f" strokeLinecap="round" strokeLinejoin="round">
            <path strokeWidth="9" d="M60 220 C58 180 64 150 60 110 C58 80 62 60 60 30" />
            <path strokeWidth="5" d="M60 150 C40 135 26 128 12 100" />
            <path strokeWidth="3" d="M30 130 C24 120 24 108 14 96" />
            <path strokeWidth="5" d="M61 120 C80 106 96 100 110 70" />
            <path strokeWidth="3" d="M92 104 C100 98 108 100 118 92" />
            <path strokeWidth="4" d="M60 80 C50 64 46 48 50 26" />
            <path strokeWidth="3" d="M62 60 C72 50 76 38 74 20" />
          </g>
        </symbol>
        <pattern id={id} width="1100" height="360" patternUnits="userSpaceOnUse">
          <use href={`#${id}-tree`} x="60" y="150" width="120" height="220" />
          <use href={`#${id}-tree`} x="360" y="190" width="90" height="165" />
          <use href={`#${id}-tree`} x="620" y="120" width="140" height="256" />
          <use href={`#${id}-tree`} x="900" y="180" width="100" height="183" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
