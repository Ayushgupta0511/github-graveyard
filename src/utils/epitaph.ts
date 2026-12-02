import type { Repo } from '../types'
import { fnv1a } from './hash'
import { daysSince } from './dates'

interface Rule {
  id: string
  test: (repo: Repo, now: number) => boolean
  lines: string[]
}

/** Ordered by priority: the first matching rule wins. */
export const EPITAPH_RULES: Rule[] = [
  {
    id: 'archived',
    test: (r) => r.archived,
    lines: [
      'Laid to rest officially.',
      'Archived with full honors.',
      'The paperwork was filed. The case is closed.',
      'Read-only, forever.',
    ],
  },
  {
    id: 'popular',
    test: (r) => r.stargazers_count >= 50,
    lines: [
      'Beloved by many, abandoned anyway.',
      'The crowd cheered. Then the author left.',
      'Mourned by a hundred strangers.',
      'Gone, but never forgotten.',
    ],
  },
  {
    id: 'no-description',
    test: (r) => !r.description || r.description.trim() === '',
    lines: [
      'Died without explaining itself.',
      'Its purpose was buried with it.',
      'No last words were left.',
      'Nobody ever knew what it was for.',
    ],
  },
  {
    id: 'no-stars',
    test: (r) => r.stargazers_count === 0,
    lines: [
      'Never found an audience.',
      'Nobody came to the funeral.',
      'Loved only by its author. Briefly.',
      'Unstarred and unmourned.',
    ],
  },
  {
    id: 'ancient',
    test: (r, now) => daysSince(r.pushed_at, now) >= 1095,
    lines: [
      'Dust gathers where commits once lived.',
      'Older than its dependencies.',
      'Its last build passed in a different era.',
      'Forgotten by everyone, including git.',
    ],
  },
]

export const FALLBACK_EPITAPHS = [
  'It worked on my machine.',
  'Merged into the great monorepo beyond.',
  'Gone to a better branch.',
  'One last commit, then silence.',
]

export function getEpitaph(repo: Repo, now: number = Date.now()): string {
  const pool = EPITAPH_RULES.find((rule) => rule.test(repo, now))?.lines ?? FALLBACK_EPITAPHS
  return pool[fnv1a(`epitaph:${repo.name}`) % pool.length]
}
