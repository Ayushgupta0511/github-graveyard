import { useCallback, useRef, useState } from 'react'
import type { Repo } from '../types'
import { GhError, fetchRepos, isValidUsername, normalizeUsername, type GhErrorKind } from '../utils/githubClient'
import { readCache, writeCache } from '../utils/cache'

export type RepoStatus = 'idle' | 'loading' | 'success' | 'error'

export interface RepoState {
  status: RepoStatus
  username: string
  repos: Repo[]
  error: GhErrorKind | null
}

const INITIAL: RepoState = { status: 'idle', username: '', repos: [], error: null }

export type LoadResult =
  | { ok: true; username: string; repos: Repo[] }
  | { ok: false; username: string; error: GhErrorKind }

export function useGithubRepos() {
  const [state, setState] = useState<RepoState>(INITIAL)
  const requestId = useRef(0)

  /** Resolves with the outcome, or null if a newer load/reset superseded this call. */
  const load = useCallback(async (raw: string): Promise<LoadResult | null> => {
    const username = normalizeUsername(raw)
    const id = ++requestId.current
    setState({ status: 'loading', username, repos: [], error: null })

    if (isValidUsername(username)) {
      const cached = readCache(username)
      if (cached) {
        setState({ status: 'success', username, repos: cached, error: null })
        return { ok: true, username, repos: cached }
      }
    }

    try {
      const repos = await fetchRepos(username)
      if (id !== requestId.current) return null
      writeCache(username, repos)
      setState({ status: 'success', username, repos, error: null })
      return { ok: true, username, repos }
    } catch (e) {
      if (id !== requestId.current) return null
      const kind: GhErrorKind = e instanceof GhError ? e.kind : 'network'
      setState({ status: 'error', username, repos: [], error: kind })
      return { ok: false, username, error: kind }
    }
  }, [])

  const reset = useCallback(() => {
    requestId.current++
    setState(INITIAL)
  }, [])

  return { ...state, load, reset }
}
