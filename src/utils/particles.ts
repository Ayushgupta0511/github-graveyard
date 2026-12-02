import { mulberry32 } from './hash'

export interface Star {
  x: number // 0..1
  y: number // 0..0.7 (upper sky)
  r: number
  phase: number
  speed: number
}

export interface Mote {
  x: number // 0..1
  y: number // 0..1
  vx: number
  vy: number
  r: number
  phase: number
  kind: 'firefly' | 'dust'
}

export const MAX_STARS = 140
export const MAX_FIREFLIES = 26
export const MAX_DUST = 40

/** Scale particle counts to viewport area, capped so low-end devices stay at 60fps. */
export function particleCounts(width: number, height: number, reduced: boolean) {
  if (reduced) return { stars: 40, fireflies: 0, dust: 0 }
  const area = Math.max(width * height, 1)
  const factor = Math.min(area / (1280 * 720), 1.4)
  return {
    stars: Math.min(MAX_STARS, Math.round(90 * factor)),
    fireflies: Math.min(MAX_FIREFLIES, Math.max(8, Math.round(16 * factor))),
    dust: Math.min(MAX_DUST, Math.max(14, Math.round(26 * factor))),
  }
}

export function makeStars(count: number, seed = 7): Star[] {
  const rand = mulberry32(seed)
  return Array.from({ length: Math.min(count, MAX_STARS) }, () => ({
    x: rand(),
    y: rand() * 0.7,
    r: 0.4 + rand() * 1.2,
    phase: rand() * Math.PI * 2,
    speed: 0.6 + rand() * 1.8,
  }))
}

export function makeMotes(fireflies: number, dust: number, seed = 11): Mote[] {
  const rand = mulberry32(seed)
  const make = (kind: Mote['kind']): Mote => ({
    x: rand(),
    y: kind === 'firefly' ? 0.45 + rand() * 0.5 : rand(),
    vx: (rand() - 0.5) * (kind === 'firefly' ? 0.012 : 0.006),
    vy: (rand() - 0.5) * (kind === 'firefly' ? 0.01 : 0.004) - (kind === 'dust' ? 0.002 : 0),
    r: kind === 'firefly' ? 1.6 + rand() * 1.4 : 0.6 + rand() * 1.1,
    phase: rand() * Math.PI * 2,
    kind,
  })
  return [
    ...Array.from({ length: Math.min(fireflies, MAX_FIREFLIES) }, () => make('firefly')),
    ...Array.from({ length: Math.min(dust, MAX_DUST) }, () => make('dust')),
  ]
}

/** Advance a mote by dt seconds, wrapping at the edges. */
export function stepMote(m: Mote, dt: number, t: number): void {
  m.x += (m.vx + Math.sin(t * 0.7 + m.phase) * 0.004) * dt
  m.y += (m.vy + Math.cos(t * 0.5 + m.phase) * 0.003) * dt
  if (m.x < -0.02) m.x = 1.02
  else if (m.x > 1.02) m.x = -0.02
  if (m.y < -0.02) m.y = 1.02
  else if (m.y > 1.02) m.y = -0.02
}
