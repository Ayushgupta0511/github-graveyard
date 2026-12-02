import { fnv1a, seededRandom } from './hash'
import { daysSince, formatRested, formatSpan } from './dates'
import { filterDead, isDead } from './deadness'
import { pickTombstone } from './tombstone'
import { EPITAPH_RULES, FALLBACK_EPITAPHS, getEpitaph } from './epitaph'
import { computeStats } from './stats'
import { NOW, daysAgoIso, makeRepo } from '../test/fixtures'

describe('hash', () => {
  it('is deterministic and spreads values', () => {
    expect(fnv1a('abc')).toBe(fnv1a('abc'))
    expect(fnv1a('abc')).not.toBe(fnv1a('abd'))
  })
  it('seeded random repeats the same sequence in [0,1)', () => {
    const a = seededRandom('x')
    const b = seededRandom('x')
    for (let i = 0; i < 20; i++) {
      const v = a()
      expect(v).toBe(b())
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})

describe('dates', () => {
  it('daysSince floors whole days and handles null/invalid', () => {
    expect(daysSince(daysAgoIso(10), NOW)).toBe(10)
    expect(daysSince(null, NOW)).toBe(0)
    expect(daysSince('nope', NOW)).toBe(0)
  })
  it('formats days, months and years with singular forms', () => {
    expect(formatSpan(1)).toBe('1 day')
    expect(formatSpan(45)).toBe('45 days')
    expect(formatSpan(60)).toBe('1 month')
    expect(formatSpan(400)).toBe('13 months')
    expect(formatSpan(729)).toBe('23 months')
    expect(formatSpan(730)).toBe('2 years')
    expect(formatSpan(365 * 5)).toBe('5 years')
    expect(formatRested(800)).toBe('Rested 2 years')
  })
})

describe('deadness', () => {
  it('is dead at exactly the threshold and alive just before', () => {
    expect(isDead(makeRepo({ pushed_at: daysAgoIso(90) }), 90, false, NOW)).toBe(true)
    expect(isDead(makeRepo({ pushed_at: daysAgoIso(89) }), 90, false, NOW)).toBe(false)
  })
  it('excludes forks unless included', () => {
    const fork = makeRepo({ fork: true })
    expect(isDead(fork, 90, false, NOW)).toBe(false)
    expect(isDead(fork, 90, true, NOW)).toBe(true)
  })
  it('does not treat archived as dead by itself', () => {
    expect(isDead(makeRepo({ archived: true, pushed_at: daysAgoIso(5) }), 90, false, NOW)).toBe(false)
  })
  it('ignores repos with no push date', () => {
    expect(isDead(makeRepo({ pushed_at: null }), 30, false, NOW)).toBe(false)
  })
  it('filters live as the threshold changes', () => {
    const repos = [
      makeRepo({ id: 1, name: 'a', pushed_at: daysAgoIso(40) }),
      makeRepo({ id: 2, name: 'b', pushed_at: daysAgoIso(200) }),
      makeRepo({ id: 3, name: 'c', pushed_at: daysAgoIso(400) }),
    ]
    expect(filterDead(repos, 30, false, NOW).map((r) => r.name)).toEqual(['a', 'b', 'c'])
    expect(filterDead(repos, 180, false, NOW).map((r) => r.name)).toEqual(['b', 'c'])
    expect(filterDead(repos, 365, false, NOW).map((r) => r.name)).toEqual(['c'])
  })
})

describe('pickTombstone', () => {
  it('is stable per name and within ranges', () => {
    const a = pickTombstone('my-repo')
    expect(pickTombstone('my-repo')).toEqual(a)
    expect(Math.abs(a.tilt)).toBeLessThanOrEqual(4)
    expect(a.mossVariant).toBeGreaterThanOrEqual(0)
    expect(a.mossVariant).toBeLessThan(3)
  })
  it('produces all four shapes across many names', () => {
    const shapes = new Set(Array.from({ length: 80 }, (_, i) => pickTombstone(`repo-${i}`).shape))
    expect(shapes).toEqual(new Set(['rounded', 'cross', 'obelisk', 'broken']))
  })
})

describe('getEpitaph', () => {
  const pool = (id: string) => EPITAPH_RULES.find((r) => r.id === id)!.lines
  it('has 3-4 variants per rule', () => {
    for (const rule of EPITAPH_RULES) {
      expect(rule.lines.length).toBeGreaterThanOrEqual(3)
      expect(rule.lines.length).toBeLessThanOrEqual(4)
    }
  })
  it('archived wins over everything', () => {
    const r = makeRepo({ archived: true, stargazers_count: 0, description: null })
    expect(pool('archived')).toContain(getEpitaph(r, NOW))
  })
  it('no description beats zero stars', () => {
    const r = makeRepo({ description: null, stargazers_count: 0 })
    expect(pool('no-description')).toContain(getEpitaph(r, NOW))
  })
  it('zero stars with a description', () => {
    const r = makeRepo({ stargazers_count: 0 })
    expect(pool('no-stars')).toContain(getEpitaph(r, NOW))
  })
  it('popular repos get the popular pool', () => {
    expect(pool('popular')).toContain(getEpitaph(makeRepo({ stargazers_count: 120 }), NOW))
  })
  it('ancient repos', () => {
    const r = makeRepo({ pushed_at: daysAgoIso(1500) })
    expect(pool('ancient')).toContain(getEpitaph(r, NOW))
  })
  it('falls back and is deterministic', () => {
    const r = makeRepo()
    expect(FALLBACK_EPITAPHS).toContain(getEpitaph(r, NOW))
    expect(getEpitaph(r, NOW)).toBe(getEpitaph(r, NOW))
  })
})

describe('computeStats', () => {
  it('handles empty input', () => {
    expect(computeStats([], NOW)).toEqual({ count: 0, oldest: null, topLanguage: null })
  })
  it('finds oldest grave and top language, ignoring null languages', () => {
    const stats = computeStats(
      [
        makeRepo({ name: 'a', language: 'Go', pushed_at: daysAgoIso(200) }),
        makeRepo({ name: 'b', language: 'Python', pushed_at: daysAgoIso(1000) }),
        makeRepo({ name: 'c', language: 'Python', pushed_at: daysAgoIso(300) }),
        makeRepo({ name: 'd', language: null, pushed_at: daysAgoIso(250) }),
      ],
      NOW,
    )
    expect(stats.count).toBe(4)
    expect(stats.oldest).toEqual({ name: 'b', ago: '2 years' })
    expect(stats.topLanguage).toBe('Python')
  })
  it('returns null language when none known', () => {
    expect(computeStats([makeRepo({ language: null })], NOW).topLanguage).toBeNull()
  })
})
