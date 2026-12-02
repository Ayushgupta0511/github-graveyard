import { memo, useMemo } from 'react'
import { motion } from 'framer-motion'
import TombstoneArt, { PLAQUE } from './TombstoneArt'
import Candle from './Candle'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { Repo } from '../../types'
import { pickTombstone } from '../../utils/tombstone'
import { getEpitaph } from '../../utils/epitaph'
import { daysSince, formatDate, formatRested } from '../../utils/dates'
import './tombstone.css'

interface Props {
  repo: Repo
  /** Seconds before this tombstone rises. */
  delay?: number
  onOpen: (repo: Repo, trigger: HTMLElement) => void
}

export function nameSizeClass(name: string): string {
  const n = name.length
  if (n <= 9) return 'tomb__name--xl'
  if (n <= 15) return 'tomb__name--l'
  if (n <= 22) return 'tomb__name--m'
  return 'tomb__name--s'
}

function Tombstone({ repo, delay = 0, onOpen }: Props) {
  const reduced = useReducedMotion()
  const look = useMemo(() => pickTombstone(repo.name), [repo.name])
  const epitaph = useMemo(() => getEpitaph(repo), [repo])
  const days = daysSince(repo.pushed_at)
  const rested = formatRested(days)
  const plaque = PLAQUE[look.shape]
  const stars = repo.stargazers_count

  const label = [
    repo.name,
    repo.language ?? 'unknown language',
    `${stars} ${stars === 1 ? 'star' : 'stars'}`,
    rested,
    epitaph,
  ].join('. ')

  return (
    <motion.div
      className="tomb-rise"
      initial={reduced ? false : { opacity: 0, y: 110, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      {!reduced && (
        <span className="tomb__dust" style={{ animationDelay: `${delay + 0.35}s` }} aria-hidden="true">
          <i /><i /><i /><i /><i />
        </span>
      )}
      <button
        type="button"
        className="tomb"
        data-shape={look.shape}
        aria-label={label}
        aria-haspopup="dialog"
        style={{ '--tilt': `${look.tilt}deg` } as React.CSSProperties}
        onClick={(e) => onOpen(repo, e.currentTarget)}
      >
        <span className="tomb__body">
          <span className="tomb__stone">
            <TombstoneArt shape={look.shape} mossVariant={look.mossVariant} crackVariant={look.crackVariant} />
            <Candle side="left" seed={look.seed} />
            <Candle side="right" seed={(look.seed * 7.3) % 1} />
            <span className="tomb__face" style={{ top: plaque.y, height: plaque.h }}>
              <span className={`tomb__name ${nameSizeClass(repo.name)}`}>{repo.name}</span>
            </span>
          </span>
          <span className="tomb__info">
            <span className="tomb__meta">
              {repo.language ?? 'Unknown tongue'} <span aria-hidden="true">·</span> <span aria-hidden="true">★</span>{' '}
              {stars}
            </span>
            <span className="tomb__dates">
              <span>
                <b>Born</b> {formatDate(repo.created_at)}
              </span>
              <span>
                <b>Died</b> {formatDate(repo.pushed_at)}
              </span>
            </span>
            <span className="tomb__rested">{rested}</span>
            <span className="tomb__epitaph">&ldquo;{epitaph}&rdquo;</span>
          </span>
        </span>
      </button>
    </motion.div>
  )
}

export default memo(Tombstone)
