/** Width a backdrop layer needs so it still covers the screen at the end of the scroll. */
export function layerWidth(viewport: number, world: number, factor: number, pad = 80): number {
  return viewport + Math.max(0, world - viewport) * factor + pad
}

/**
 * Horizontal offset for a layer.
 * @param scrollLeft scroller position in px
 * @param factor 1 = moves with the tombstones, <1 = farther away, >1 = in front
 * @param mouse pointer position from -0.5 (left) to 0.5 (right)
 * @param mouseDepth max px of pointer-driven shift
 */
export function layerOffset(scrollLeft: number, factor: number, mouse: number, mouseDepth: number): number {
  return -scrollLeft * factor + mouse * mouseDepth
}
