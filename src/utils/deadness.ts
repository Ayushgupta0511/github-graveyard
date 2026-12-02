import type { Repo } from '../types'
import { daysSince } from './dates'

export function isDead(
  repo: Repo,
  thresholdDays: number,
  includeForks: boolean,
  now: number = Date.now(),
): boolean {
  if (repo.fork && !includeForks) return false
  if (!repo.pushed_at) return false
  return daysSince(repo.pushed_at, now) >= thresholdDays
}

/** Dead repos, most recently dead first (input from GitHub is sorted by push). */
export function filterDead(
  repos: Repo[],
  thresholdDays: number,
  includeForks: boolean,
  now: number = Date.now(),
): Repo[] {
  return repos
    .filter((r) => isDead(r, thresholdDays, includeForks, now))
    .sort((a, b) => Date.parse(b.pushed_at!) - Date.parse(a.pushed_at!))
}
