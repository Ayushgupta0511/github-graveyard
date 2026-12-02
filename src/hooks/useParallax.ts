import { useEffect, type RefObject } from 'react'
import { layerOffset } from '../utils/parallax'

/**
 * Moves every `[data-parallax]` element inside `root` as the scroller scrolls and the
 * pointer moves. Transform only, one rAF per frame, no React state.
 *   data-factor: scroll factor   data-mouse: max px of pointer shift (default 0)
 */
export function useParallax(
  root: RefObject<HTMLElement | null>,
  scroller: RefObject<HTMLElement | null>,
  options: { mouse: boolean },
) {
  const { mouse: mouseEnabled } = options

  useEffect(() => {
    const rootEl = root.current
    const scrollEl = scroller.current
    if (!rootEl || !scrollEl) return

    let mouseX = 0
    let mouseY = 0
    let raf = 0

    const apply = () => {
      raf = 0
      const sl = scrollEl.scrollLeft
      rootEl.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const factor = parseFloat(el.dataset.factor ?? '0')
        const depth = parseFloat(el.dataset.mouse ?? '0')
        const x = layerOffset(sl, factor, mouseX, depth)
        const y = mouseY * depth * 0.35
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      })
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      mouseX = e.clientX / window.innerWidth - 0.5
      mouseY = e.clientY / window.innerHeight - 0.5
      schedule()
    }

    scrollEl.addEventListener('scroll', schedule, { passive: true })
    if (mouseEnabled) window.addEventListener('pointermove', onMove, { passive: true })
    apply()
    return () => {
      scrollEl.removeEventListener('scroll', schedule)
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [root, scroller, mouseEnabled])
}
