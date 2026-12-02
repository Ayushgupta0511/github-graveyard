import { mulberry32 } from './hash'

export interface GravePosition {
  x: number
  /** 0 = front row, 1 = back row (higher up and smaller) */
  row: 0 | 1
  scale: number
  /** small vertical jitter in px so the rows do not look ruled */
  jitterY: number
}

export const GRAVE_SPACING = 230
export const SIDE_PADDING = 140

/** Two staggered depth rows. Position depends only on index, so it is stable. */
export function layoutGraves(count: number, spacing = GRAVE_SPACING): { positions: GravePosition[]; width: number } {
  const rand = mulberry32(count * 7919 + 13)
  const positions: GravePosition[] = []
  for (let i = 0; i < count; i++) {
    const row = (i % 2) as 0 | 1
    const col = Math.floor(i / 2)
    positions.push({
      x: SIDE_PADDING + col * spacing + (row === 1 ? spacing / 2 : 0) + Math.round((rand() - 0.5) * 24),
      row,
      scale: row === 0 ? 1 : 0.84,
      jitterY: Math.round(rand() * 14),
    })
  }
  const cols = Math.ceil(count / 2)
  const width = SIDE_PADDING * 2 + Math.max(cols, 1) * spacing + (count > 1 ? spacing / 2 : 0)
  return { positions, width }
}
