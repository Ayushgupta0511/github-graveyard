import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import GraveyardScene from './GraveyardScene'
import GraveyardHeader from './GraveyardHeader'
import GraveModal from './GraveModal'
import Tombstone from './Tombstone'
import { TombstoneDefs } from './TombstoneArt'
import type { Repo, Threshold } from '../../types'
import { filterDead } from '../../utils/deadness'
import { computeStats } from '../../utils/stats'

interface Props {
  username: string
  repos: Repo[]
  onBack: () => void
}

const STAGGER = 0.07
const MAX_STAGGER = 1.8
const SETTLE_MS = 3200

export default function GraveyardPage({ username, repos, onBack }: Props) {
  const [threshold, setThreshold] = useState<Threshold>(90)
  const [includeForks, setIncludeForks] = useState(false)
  const [selected, setSelected] = useState<Repo | null>(null)
  const [settled, setSettled] = useState(false)
  const triggerRef = useRef<HTMLElement | null>(null)

  // After the opening sequence, tombstones added by the slider appear almost immediately.
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), SETTLE_MS)
    return () => clearTimeout(t)
  }, [])

  const dead = useMemo(() => filterDead(repos, threshold, includeForks), [repos, threshold, includeForks])
  const stats = useMemo(() => computeStats(dead), [dead])

  const open = useCallback((repo: Repo, trigger: HTMLElement) => {
    triggerRef.current = trigger
    setSelected(repo)
  }, [])

  const close = useCallback(() => {
    setSelected(null)
    // Restore focus once the dialog has unmounted.
    requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  return (
    <>
      <TombstoneDefs />
      <GraveyardScene
        items={dead}
        getKey={(r) => r.id}
        renderItem={(repo, i) => (
          <Tombstone
            repo={repo}
            delay={settled ? 0.05 : Math.min(i * STAGGER, MAX_STAGGER) + 0.5}
            onOpen={open}
          />
        )}
        overlay={
          <>
            <GraveyardHeader
              username={username}
              stats={stats}
              threshold={threshold}
              onThreshold={setThreshold}
              includeForks={includeForks}
              onIncludeForks={setIncludeForks}
              onBack={onBack}
            />
            {dead.length === 0 && (
              <p className="gy__bare" role="status">
                The ground is bare at this threshold. Try a shorter rest period or include forks.
              </p>
            )}
          </>
        }
      />
      <AnimatePresence>{selected && <GraveModal key={selected.id} repo={selected} onClose={close} />}</AnimatePresence>
    </>
  )
}
