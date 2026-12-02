import NightScene from '../atmosphere/NightScene'
import './status.css'

const DIRT = Array.from({ length: 14 }, (_, i) => ({
  dx: ((i * 37) % 120) - 60,
  rise: 70 + ((i * 53) % 90),
  delay: (i * 0.11) % 1.4,
  size: 4 + ((i * 7) % 6),
}))

/** "Digging..." loading screen: a shovel, flying dirt and a growing mound. */
export default function Digging({ username }: { username: string }) {
  return (
    <div className="status">
      <NightScene fireflies={false} />
      <main id="main" className="status__content">
        <div className="dig" role="status" aria-live="polite">
          <div className="dig__stage" aria-hidden="true">
            <div className="dig__dirt">
              {DIRT.map((d, i) => (
                <span
                  key={i}
                  className="dig__particle"
                  style={
                    {
                      '--dx': `${d.dx}px`,
                      '--rise': `${d.rise}px`,
                      animationDelay: `${d.delay}s`,
                      width: d.size,
                      height: d.size,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
            <svg className="dig__shovel" viewBox="0 0 120 200" width="120" height="200">
              <rect x="56" y="0" width="8" height="120" rx="4" fill="#6b4a2f" />
              <rect x="44" y="0" width="32" height="10" rx="5" fill="#6b4a2f" />
              <path d="M36 112 H84 L78 188 Q60 204 42 188 Z" fill="#9a97a8" stroke="#4a4556" strokeWidth="3" />
              <path d="M60 116 V180" stroke="#4a4556" strokeWidth="2" opacity="0.6" />
            </svg>
            <div className="dig__mound" />
          </div>
          <p className="dig__text">
            Digging<span className="dig__dots" aria-hidden="true" />
          </p>
          <p className="dig__sub">Searching the earth for @{username}&apos;s forgotten projects</p>
        </div>
      </main>
    </div>
  )
}
