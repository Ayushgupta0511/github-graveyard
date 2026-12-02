import type { TombstoneShape } from '../types'
import { seededRandom } from './hash'

export interface TombstoneStyle {
  shape: TombstoneShape
  /** degrees, within +-4 */
  tilt: number
  /** 0..2 */
  mossVariant: number
  /** 0..2 */
  crackVariant: number
  /** 0..1, used for picking epitaph variants and small visual offsets */
  seed: number
}

const SHAPES: TombstoneShape[] = ['rounded', 'cross', 'obelisk', 'broken']

export function pickTombstone(name: string): TombstoneStyle {
  const rand = seededRandom(`tomb:${name}`)
  const shape = SHAPES[Math.floor(rand() * SHAPES.length)]
  const tilt = Math.round((rand() * 8 - 4) * 10) / 10
  const mossVariant = Math.floor(rand() * 3)
  const crackVariant = Math.floor(rand() * 3)
  return { shape, tilt, mossVariant, crackVariant, seed: rand() }
}
