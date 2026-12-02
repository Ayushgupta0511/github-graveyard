import { mulberry32 } from './hash'

export interface Crow {
  id: number
  /** vertical start, % of screen height */
  top: number
  /** seconds before this crow launches, relative to the flock */
  delay: number
  /** seconds to cross the screen */
  duration: number
  /** 1 = flies left to right, -1 = right to left */
  dir: 1 | -1
  /** final size multiplier; crows start small and grow as they approach */
  size: number
  /** vertical rise (negative = up) in vh over the crossing */
  rise: number
  /** wing flap period in seconds */
  flap: number
}

export interface Flock {
  id: number
  /** seconds after mount that the flock launches */
  start: number
  crows: Crow[]
}

/** Intro flocks launch at fixed times, then the sky stays quiet until a later flock. */
export const FLOCK_STARTS = [0.8, 6.5, 14]

export function makeFlocks(seed = 99): Flock[] {
  const rand = mulberry32(seed)
  let crowId = 1
  return FLOCK_STARTS.map((start, f) => {
    const dir: 1 | -1 = f % 2 === 0 ? 1 : -1
    const count = 5 + Math.floor(rand() * 3)
    const baseTop = 38 + rand() * 20
    return {
      id: f,
      start,
      crows: Array.from({ length: count }, (_, i) => ({
        id: crowId++,
        top: baseTop + (rand() - 0.5) * 16,
        delay: i * 0.22 + rand() * 0.25,
        duration: 6.5 + rand() * 2.5,
        dir,
        size: 0.9 + rand() * 0.9,
        rise: -(22 + rand() * 22),
        flap: 0.32 + rand() * 0.14,
      })),
    }
  })
}
