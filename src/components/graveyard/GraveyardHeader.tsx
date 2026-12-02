import { THRESHOLDS, type Threshold } from '../../types'
import type { GraveyardStats } from '../../utils/stats'
import './header.css'

interface Props {
  username: string
  stats: GraveyardStats
  threshold: Threshold
  onThreshold: (t: Threshold) => void
  includeForks: boolean
  onIncludeForks: (v: boolean) => void
  onBack: () => void
}

export function buriedText(count: number): string {
  return `${count} ${count === 1 ? 'project' : 'projects'} buried`
}

export default function GraveyardHeader({
  username,
  stats,
  threshold,
  onThreshold,
  includeForks,
  onIncludeForks,
  onBack,
}: Props) {
  const index = THRESHOLDS.indexOf(threshold)

  return (
    <header className="gh">
      <div className="gh__top">
        <button type="button" className="gh__back" onClick={onBack}>
          <span aria-hidden="true">&larr;</span> Leave
        </button>
        <h1 className="gh__title">{username}&apos;s graveyard</h1>
      </div>

      <ul className="gh__stats" aria-label="Graveyard statistics">
        <li>
          <strong>{buriedText(stats.count)}</strong>
        </li>
        <li>
          Oldest grave:{' '}
          <strong>{stats.oldest ? `${stats.oldest.name} (${stats.oldest.ago} ago)` : 'none'}</strong>
        </li>
        <li>
          Most haunted language: <strong>{stats.topLanguage ?? 'unknown'}</strong>
        </li>
      </ul>

      <div className="gh__controls">
        <div className="gh__slider">
          <label htmlFor="gh-threshold" className="gh__label">
            Dead after <strong>{threshold} days</strong> untouched
          </label>
          <input
            id="gh-threshold"
            type="range"
            min={0}
            max={THRESHOLDS.length - 1}
            step={1}
            value={index}
            aria-valuetext={`${threshold} days`}
            onChange={(e) => onThreshold(THRESHOLDS[Number(e.target.value)])}
          />
          <div className="gh__ticks" aria-hidden="true">
            {THRESHOLDS.map((t) => (
              <span key={t} className={t === threshold ? 'is-active' : ''}>
                {t}
              </span>
            ))}
          </div>
        </div>

        <label className="gh__toggle">
          <input type="checkbox" checked={includeForks} onChange={(e) => onIncludeForks(e.target.checked)} />
          <span className="gh__switch" aria-hidden="true" />
          <span>Include forks</span>
        </label>
      </div>
    </header>
  )
}
