import { useEffect, useRef } from 'react'
import NightScene from '../atmosphere/NightScene'
import { statusMessage, type StatusKind } from '../../utils/messages'
import './status.css'

interface Props {
  kind: StatusKind
  username: string
  onBack: () => void
}

/** Themed error and empty states, shown as a weathered stone plaque. */
export default function StatusScreen({ kind, username, onBack }: Props) {
  const msg = statusMessage(kind, username)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => btn.current?.focus(), [])

  return (
    <div className="status">
      <NightScene fireflies={kind === 'empty'} />
      <main id="main" className="status__content">
        <section className={`plaque plaque--${msg.tone}`} role={msg.tone === 'danger' ? 'alert' : 'status'}>
          <span className="plaque__icon" aria-hidden="true">
            {kind === 'empty' ? '☥' : '☠'}
          </span>
          <h1 className="plaque__title">{msg.title}</h1>
          <p className="plaque__detail">{msg.detail}</p>
          <button ref={btn} type="button" className="plaque__button" onClick={onBack}>
            Try another name
          </button>
        </section>
      </main>
    </div>
  )
}
