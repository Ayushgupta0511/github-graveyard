import type { Repo } from '../types'

export const NOW = Date.parse('2026-12-02T00:00:00Z')
const DAY = 86_400_000

export function daysAgoIso(days: number, now: number = NOW): string {
  return new Date(now - days * DAY).toISOString()
}

export function makeRepo(overrides: Partial<Repo> = {}): Repo {
  const name = overrides.name ?? 'old-project'
  return {
    id: 1,
    name,
    full_name: `someone/${name}`,
    html_url: `https://github.com/someone/${name}`,
    description: 'A project',
    language: 'TypeScript',
    stargazers_count: 3,
    forks_count: 0,
    fork: false,
    archived: false,
    created_at: daysAgoIso(900),
    pushed_at: daysAgoIso(200),
    ...overrides,
  }
}
