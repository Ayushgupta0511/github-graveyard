import { useMemo } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { makeFlocks } from '../../utils/crows'
import './crows.css'

function CrowSvg() {
  return (
    <svg className="crow__svg" viewBox="0 0 80 40" width="80" height="40" aria-hidden="true">
      <g className="crow__wing crow__wing--l">
        <path d="M40 22 C34 8 20 2 2 6 C12 10 16 16 20 26 C28 20 34 22 40 22 Z" />
      </g>
      <g className="crow__wing crow__wing--r">
        <path d="M40 22 C46 8 60 2 78 6 C68 10 64 16 60 26 C52 20 46 22 40 22 Z" />
      </g>
      <ellipse cx="40" cy="24" rx="7" ry="5.5" />
      <path d="M44 20 C50 18 54 20 56 23 L62 24 L55 26 C52 28 47 27 44 25 Z" />
      <path d="M34 26 L24 32 L36 29 Z" />
    </svg>
  )
}

/**
 * Flocks of crows swoop in from the distance, grow as they near the viewer,
 * and fade away. Purely decorative, so it is hidden from assistive tech and removed
 * under reduced motion.
 */
export default function Crows() {
  const reduced = useReducedMotion()
  const flocks = useMemo(() => makeFlocks(), [])
  if (reduced) return null

  return (
    <div className="crows" aria-hidden="true">
      {flocks.map((flock) =>
        flock.crows.map((c) => (
          <div
            key={c.id}
            className="crow"
            data-testid="crow"
            style={
              {
                top: `${c.top}%`,
                '--dur': `${c.duration}s`,
                '--delay': `${flock.start + c.delay}s`,
                '--from': c.dir === 1 ? '-14vw' : '114vw',
                '--to': c.dir === 1 ? '114vw' : '-14vw',
                '--rise': `${c.rise}vh`,
                '--size': c.size,
                '--flip': c.dir,
                '--flap': `${c.flap}s`,
              } as React.CSSProperties
            }
          >
            <div className="crow__bob">
              <CrowSvg />
            </div>
          </div>
        )),
      )}
    </div>
  )
}
