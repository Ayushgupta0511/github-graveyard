export interface Bat {
  id: number
  /** vertical start, % of the sky */
  top: number
  /** seconds to cross the screen */
  duration: number
  /** 1 = left to right, -1 = right to left */
  dir: 1 | -1
  scale: number
  /** vertical bob in px */
  bob: number
}

export const MAX_BATS = 3
export const MIN_GAP_MS = 5000
export const MAX_GAP_MS = 16000

let nextId = 1

export function makeBat(rand: () => number): Bat {
  return {
    id: nextId++,
    top: 6 + rand() * 30,
    duration: 7 + rand() * 6,
    dir: rand() < 0.5 ? 1 : -1,
    scale: 0.6 + rand() * 0.7,
    bob: 16 + rand() * 40,
  }
}

export function nextGap(rand: () => number): number {
  return MIN_GAP_MS + rand() * (MAX_GAP_MS - MIN_GAP_MS)
}

/**
 * Calls `spawn` at random intervals. Returns a cancel function.
 * `canSpawn` lets the caller skip a tick (tab hidden, too many bats).
 */
export function scheduleBats(
  spawn: () => void,
  canSpawn: () => boolean,
  rand: () => number = Math.random,
): () => void {
  let timer: ReturnType<typeof setTimeout>
  const tick = () => {
    if (canSpawn()) spawn()
    timer = setTimeout(tick, nextGap(rand))
  }
  timer = setTimeout(tick, 2500 + rand() * 3000)
  return () => clearTimeout(timer)
}
