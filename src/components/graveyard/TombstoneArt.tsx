import { useId } from 'react'
import type { TombstoneShape } from '../../types'

/** Silhouettes in a 200x260 box, base on y=260. Each has a base block that carries the name plaque. */
export const SHAPE_PATHS: Record<TombstoneShape, string> = {
  rounded: 'M30 260 V92 A70 70 0 0 1 170 92 V260 Z',
  cross: 'M86 8 H114 V44 H156 V72 H114 V118 H170 V260 H30 V118 H86 V72 H44 V44 H86 Z',
  obelisk: 'M100 6 L124 40 L134 118 H168 V260 H32 V118 H66 L76 40 Z',
  broken: 'M32 260 V76 L56 62 L70 82 L94 44 L116 72 L138 56 L168 82 V260 Z',
}

/** Name plaque position (y, height) for each shape. */
export const PLAQUE: Record<TombstoneShape, { y: number; h: number }> = {
  rounded: { y: 100, h: 92 },
  cross: { y: 134, h: 92 },
  obelisk: { y: 134, h: 92 },
  broken: { y: 104, h: 98 },
}

const MOSS: string[] = [
  // 0: bottom-left creep + top-right tuft
  'M30 260 V222 C44 214 52 226 66 218 C80 212 86 232 100 226 V260 Z M130 8 C146 14 150 28 170 30 V70 C156 64 150 52 138 54 Z',
  // 1: bottom-right creep + left drip
  'M100 260 V228 C116 222 128 234 142 224 C154 218 164 230 170 224 V260 Z M30 96 C40 100 42 116 34 128 C30 136 30 118 30 110 Z',
  // 2: patches along base and a top cap
  'M30 260 V236 C40 230 46 240 56 234 V260 Z M140 260 V230 C150 224 160 232 170 226 V260 Z M60 14 C80 4 120 4 140 14 C130 22 120 18 100 24 C84 18 72 24 60 14 Z',
]

const CRACKS: string[] = [
  'M104 36 L98 62 L108 82 L96 104 L104 124',
  'M52 150 L70 160 L66 178 L86 190 L82 206',
  'M150 120 L138 140 L148 158 L134 176 M138 140 L120 144',
]

interface Props {
  shape: TombstoneShape
  mossVariant: number
  crackVariant: number
}

export default function TombstoneArt({ shape, mossVariant, crackVariant }: Props) {
  const uid = useId().replace(/:/g, '')
  const clip = `clip-${uid}`
  const d = SHAPE_PATHS[shape]
  const plaque = PLAQUE[shape]

  return (
    <svg className="tomb__art" viewBox="0 0 200 260" width="200" height="260" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill="url(#gy-stone)" />
      <g clipPath={`url(#${clip})`}>
        <rect width="200" height="260" fill="url(#gy-grain)" />
        <rect width="200" height="260" fill="url(#gy-shade)" />
        <path d={MOSS[mossVariant % MOSS.length]} fill="#3f7a52" opacity="0.62" />
        <path d={MOSS[mossVariant % MOSS.length]} fill="none" stroke="#7CFFB2" strokeOpacity="0.18" strokeWidth="1" />
        <path d={CRACKS[crackVariant % CRACKS.length]} fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth="2.2" strokeLinejoin="round" />
        <path
          d={CRACKS[crackVariant % CRACKS.length]}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1"
          transform="translate(1.4 1.4)"
        />
        <rect
          x="42"
          y={plaque.y}
          width="116"
          height={plaque.h}
          rx="8"
          fill="rgba(8,4,16,0.42)"
          stroke="rgba(255,255,255,0.1)"
        />
      </g>
      <path d={d} fill="none" stroke="rgba(190,184,210,0.4)" strokeWidth="1.5" />
      {shape === 'broken' && (
        <path d="M148 260 L160 242 L170 250 L186 238 L196 260 Z" fill="url(#gy-stone)" stroke="rgba(190,184,210,0.35)" />
      )}
    </svg>
  )
}

/** Shared gradients and patterns. Render once per page. */
export function TombstoneDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gy-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a859c" />
          <stop offset="0.55" stopColor="#625d75" />
          <stop offset="1" stopColor="#403b50" />
        </linearGradient>
        <linearGradient id="gy-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        <pattern id="gy-grain" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="3" r="0.8" fill="#000" opacity="0.18" />
          <circle cx="9" cy="7" r="0.6" fill="#fff" opacity="0.12" />
          <circle cx="5" cy="12" r="0.9" fill="#000" opacity="0.14" />
          <circle cx="12" cy="1" r="0.5" fill="#fff" opacity="0.1" />
        </pattern>
      </defs>
    </svg>
  )
}
