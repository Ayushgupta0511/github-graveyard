import type { Repo } from '../types'
import { daysSince, formatSpan } from './dates'

export interface GraveyardStats {
  count: number
  oldest: { name: string; ago: string } | null
  topLanguage: string | null
}

export function computeStats(dead: Repo[], now: number = Date.now()): GraveyardStats {
  if (dead.length === 0) return { count: 0, oldest: null, topLanguage: null }

  const oldest = dead.reduce((a, b) =>
    Date.parse(a.pushed_at ?? '') <= Date.parse(b.pushed_at ?? '') ? a : b,
  )

  const counts = new Map<string, number>()
  for (const r of dead) {
    if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1)
  }
  let topLanguage: string | null = null
  let best = 0
  for (const [lang, n] of counts) {
    if (n > best || (n === best && topLanguage !== null && lang < topLanguage)) {
      best = n
      topLanguage = lang
    }
  }

  return {
    count: dead.length,
    oldest: { name: oldest.name, ago: formatSpan(daysSince(oldest.pushed_at, now)) },
    topLanguage,
  }
}
