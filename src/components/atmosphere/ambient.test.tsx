import { render } from '@testing-library/react'
import { vi } from 'vitest'
import Bats from './Bats'
import Fog from './Fog'
import { MAX_BATS, MAX_GAP_MS, MIN_GAP_MS, makeBat, nextGap, scheduleBats } from '../../utils/bats'
import { MAX_DUST, MAX_FIREFLIES, MAX_STARS, makeMotes, makeStars, particleCounts } from '../../utils/particles'

describe('particles', () => {
  it('caps counts regardless of viewport size', () => {
    const c = particleCounts(8000, 5000, false)
    expect(c.stars).toBeLessThanOrEqual(MAX_STARS)
    expect(c.fireflies).toBeLessThanOrEqual(MAX_FIREFLIES)
    expect(c.dust).toBeLessThanOrEqual(MAX_DUST)
    expect(makeStars(9999)).toHaveLength(MAX_STARS)
    expect(makeMotes(999, 999)).toHaveLength(MAX_FIREFLIES + MAX_DUST)
  })
  it('drops moving particles under reduced motion', () => {
    const c = particleCounts(1280, 720, true)
    expect(c.fireflies).toBe(0)
    expect(c.dust).toBe(0)
  })
})

describe('bats', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('spawns at random intervals within bounds and can be cancelled', () => {
    expect(nextGap(() => 0)).toBe(MIN_GAP_MS)
    expect(nextGap(() => 1)).toBe(MAX_GAP_MS)
    const spawn = vi.fn()
    const cancel = scheduleBats(spawn, () => true, () => 0)
    vi.advanceTimersByTime(2500 + MIN_GAP_MS * 2)
    expect(spawn.mock.calls.length).toBeGreaterThanOrEqual(2)
    cancel()
    const n = spawn.mock.calls.length
    vi.advanceTimersByTime(60000)
    expect(spawn).toHaveBeenCalledTimes(n)
  })
  it('skips spawning when not allowed', () => {
    const spawn = vi.fn()
    scheduleBats(spawn, () => false, () => 0)
    vi.advanceTimersByTime(30000)
    expect(spawn).not.toHaveBeenCalled()
  })
  it('creates bats with valid ranges', () => {
    const b = makeBat(() => 0.5)
    expect(b.top).toBeGreaterThan(0)
    expect([1, -1]).toContain(b.dir)
    expect(MAX_BATS).toBeGreaterThan(0)
  })
  it('renders nothing under reduced motion', () => {
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: q.includes('reduce'),
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia
    const { container } = render(<Bats />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('Fog', () => {
  it('renders the requested number of layers', () => {
    const { container } = render(<Fog layers={2} />)
    expect(container.querySelectorAll('.fog__layer')).toHaveLength(2)
  })
})
