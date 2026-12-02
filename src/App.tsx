import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Landing from './components/landing/Landing'
import Digging from './components/ui/Digging'
import StatusScreen from './components/ui/StatusScreen'
import FogWipe from './components/ui/FogWipe'
import Lantern from './components/atmosphere/Lantern'
import GraveyardPage from './components/graveyard/GraveyardPage'
import { useGithubRepos } from './hooks/useGithubRepos'
import { useReducedMotion } from './hooks/useReducedMotion'
import { filterDead } from './utils/deadness'
import type { GhErrorKind } from './utils/githubClient'
import type { Repo } from './types'

export type View = 'landing' | 'digging' | 'graveyard' | 'error' | 'empty'

const DEFAULT_THRESHOLD = 90
const MIN_DIG_MS = 1800

export default function App() {
  const { load, reset } = useGithubRepos()
  const reduced = useReducedMotion()
  const [view, setView] = useState<View>('landing')
  const [username, setUsername] = useState('')
  const [repos, setRepos] = useState<Repo[]>([])
  const [error, setError] = useState<GhErrorKind>('network')
  const [navigated, setNavigated] = useState(false)

  const handleSubmit = async (name: string) => {
    setNavigated(true)
    setUsername(name)
    setView('digging')
    const minimum = new Promise((r) => setTimeout(r, reduced ? 300 : MIN_DIG_MS))
    const [result] = await Promise.all([load(name), minimum])
    if (!result) return // superseded by a newer request or a reset
    setUsername(result.username)
    if (!result.ok) {
      setError(result.error)
      setView('error')
    } else if (filterDead(result.repos, DEFAULT_THRESHOLD, false).length === 0) {
      setRepos(result.repos)
      setView('empty')
    } else {
      setRepos(result.repos)
      setView('graveyard')
    }
  }

  const goBack = () => {
    reset()
    setRepos([])
    setView('landing')
  }

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Lantern />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          className="phase"
          initial={reduced ? false : { opacity: 0, scale: view === 'graveyard' ? 1.08 : 1, y: view === 'graveyard' ? -24 : 0 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.45 } }}
          transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {view === 'landing' && <Landing onSubmit={handleSubmit} initialValue={username} />}
          {view === 'digging' && <Digging username={username} />}
          {view === 'error' && <StatusScreen kind={error} username={username} onBack={goBack} />}
          {view === 'empty' && <StatusScreen kind="empty" username={username} onBack={goBack} />}
          {view === 'graveyard' && <GraveyardPage username={username} repos={repos} onBack={goBack} />}
        </motion.div>
      </AnimatePresence>
      {navigated && <FogWipe key={view} />}
    </>
  )
}
