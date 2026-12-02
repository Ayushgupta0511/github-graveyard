interface Props {
  side: 'left' | 'right'
  /** 0..1, varies flicker speed so candles never beat in unison */
  seed: number
}

/** Candle that sits in front of a grave. Brightness is driven by CSS from hover and focus state. */
export default function Candle({ side, seed }: Props) {
  const dur = 0.8 + seed * 0.9
  return (
    <span
      className={`candle candle--${side}`}
      aria-hidden="true"
      style={{ '--flick': `${dur}s`, '--phase': `${-seed * 3}s` } as React.CSSProperties}
    >
      <span className="candle__glow" />
      <svg viewBox="0 0 20 44" width="20" height="44">
        <rect x="5" y="20" width="10" height="22" rx="2" fill="#e9e1cc" />
        <rect x="5" y="20" width="10" height="5" rx="2" fill="#fff6dd" opacity="0.7" />
        <path d="M9 36 q-3 3 -1 6 h4 q2 -3 -1 -6" fill="#cfc4a6" opacity="0.7" />
        <rect x="9.4" y="15" width="1.2" height="6" fill="#2a1f14" />
        <g className="candle__flame">
          <path d="M10 2 C14 8 15 12 10 16 C5 12 6 8 10 2 Z" fill="#ffb347" />
          <path d="M10 7 C12 10 12 13 10 15 C8 13 8 10 10 7 Z" fill="#fff4c2" />
        </g>
      </svg>
    </span>
  )
}
