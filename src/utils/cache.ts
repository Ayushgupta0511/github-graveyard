import type { Repo } from '../types'

export const CACHE_TTL_MS = 10 * 60 * 1000
const keyFor = (username: string) => `ghg:v1:${username.toLowerCase()}`

export function readCache(username: string, now: number = Date.now()): Repo[] | null {
  try {
    const raw = localStorage.getItem(keyFor(username))
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof (parsed as { ts: unknown }).ts !== 'number' ||
      !Array.isArray((parsed as { repos: unknown }).repos)
    ) {
      return null
    }
    const { ts, repos } = parsed as { ts: number; repos: Repo[] }
    if (now - ts > CACHE_TTL_MS || ts > now) return null
    return repos
  } catch {
    return null
  }
}

export function writeCache(username: string, repos: Repo[], now: number = Date.now()): void {
  try {
    localStorage.setItem(keyFor(username), JSON.stringify({ ts: now, repos }))
  } catch {
    // Storage full or unavailable: caching is best effort.
  }
}
