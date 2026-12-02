import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { MAX_BATS, makeBat, scheduleBats, type Bat } from '../../utils/bats'
import './bats.css'

/** Bats that cross the sky at random intervals. Off entirely under reduced motion. */
export default function Bats() {
  const reduced = useReducedMotion()
  const [bats, setBats] = useState<Bat[]>([])
  const count = useRef(0)

  useEffect(() => {
    if (reduced) return
    return scheduleBats(
      () => {
        const bat = makeBat(Math.random)
        count.current++
        setBats((b) => [...b, bat])
      },
      () => !document.hidden && count.current < MAX_BATS,
    )
  }, [reduced])

  if (reduced) return null

  return (
    <div className="bats" aria-hidden="true">
      {bats.map((bat) => (
        <div
          key={bat.id}
          className="bat"
          data-testid="bat"
          style={
            {
              top: `${bat.top}%`,
              '--dur': `${bat.duration}s`,
              '--from': bat.dir === 1 ? '-12vw' : '112vw',
              '--to': bat.dir === 1 ? '112vw' : '-12vw',
              '--bob': `${bat.bob}px`,
              '--flip': bat.dir === 1 ? 1 : -1,
              '--s': bat.scale,
            } as React.CSSProperties
          }
          onAnimationEnd={(e) => {
            if (e.animationName !== 'bat-cross') return
            count.current--
            setBats((b) => b.filter((x) => x.id !== bat.id))
          }}
        >
          <svg className="bat__svg" viewBox="0 0 64 28" width="64" height="28">
            <g className="bat__wing bat__wing--l">
              <path d="M32 14 C26 4 14 2 2 6 C8 8 10 12 12 18 C16 14 20 14 24 20 C26 18 30 16 32 14 Z" />
            </g>
            <g className="bat__wing bat__wing--r">
              <path d="M32 14 C38 4 50 2 62 6 C56 8 54 12 52 18 C48 14 44 14 40 20 C38 18 34 16 32 14 Z" />
            </g>
            <ellipse cx="32" cy="16" rx="4" ry="6" />
            <path d="M28 11 L29 5 L32 9 L35 5 L36 11 Z" />
          </svg>
        </div>
      ))}
    </div>
  )
}
