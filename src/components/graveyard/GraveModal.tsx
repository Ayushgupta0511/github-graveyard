import { useEffect, useMemo, useRef } from 'react'
import { motion } from 'framer-motion'
import type { Repo } from '../../types'
import { getEpitaph } from '../../utils/epitaph'
import { daysSince, formatDate, formatRested } from '../../utils/dates'
import './modal.css'

interface Props {
  repo: Repo
  onClose: () => void
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Stone-tablet dialog with a focus trap. The caller restores focus after it closes. */
export default function GraveModal({ repo, onClose }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const epitaph = useMemo(() => getEpitaph(repo), [repo])
  const rested = formatRested(daysSince(repo.pushed_at))

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE)
      if (!nodes || nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || !dialogRef.current?.contains(active))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !dialogRef.current?.contains(active))) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={dialogRef}
        className="tablet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tablet-title"
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 id="tablet-title" className="tablet__title">
          {repo.name}
        </h2>
        <p className="tablet__epitaph">&ldquo;{epitaph}&rdquo;</p>
        <p className="tablet__desc">{repo.description?.trim() || 'No last words were left.'}</p>

        <dl className="tablet__grid">
          <div>
            <dt>Language</dt>
            <dd>{repo.language ?? 'Unknown'}</dd>
          </div>
          <div>
            <dt>Stars</dt>
            <dd>{repo.stargazers_count}</dd>
          </div>
          <div>
            <dt>Forks</dt>
            <dd>{repo.forks_count}</dd>
          </div>
          <div>
            <dt>Born</dt>
            <dd>{formatDate(repo.created_at)}</dd>
          </div>
          <div>
            <dt>Died</dt>
            <dd>{formatDate(repo.pushed_at)}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{repo.archived ? 'Archived' : repo.fork ? 'Fork' : 'Abandoned'}</dd>
          </div>
        </dl>

        <p className="tablet__rested">{rested}</p>

        <div className="tablet__actions">
          <a className="tablet__link" href={repo.html_url} target="_blank" rel="noopener noreferrer">
            View on GitHub <span aria-hidden="true">&nearr;</span>
          </a>
          <button ref={closeRef} type="button" className="tablet__close" onClick={onClose}>
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
