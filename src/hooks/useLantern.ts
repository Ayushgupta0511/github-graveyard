import { useEffect, type RefObject } from 'react'
import { useMediaQuery } from './useMediaQuery'
import { useReducedMotion } from './useReducedMotion'

/** Move `current` toward `target`, snapping when close. Pure, so it is easy to test. */
export function easeToward(current: number, target: number, factor = 0.18): number {
  const d = target - current
  return Math.abs(d) < 0.5 ? target : current + d * factor
}

/**
 * Drives the lantern overlay. Writes --lx / --ly straight to the element,
 * so pointer movement never causes a React re-render.
 * Fine pointer: light follows the cursor. Coarse pointer: ambient glow plus tap highlight.
 */
export function useLantern(ref: RefObject<HTMLElement | null>) {
  const coarse = useMediaQuery('(pointer: coarse)')
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const set = (x: number, y: number) => {
      el.style.setProperty('--lx', `${x}px`)
      el.style.setProperty('--ly', `${y}px`)
    }
    set(window.innerWidth * 0.5, window.innerHeight * 0.4)

    if (coarse) {
      let timer = 0
      const onDown = (e: PointerEvent) => {
        set(e.clientX, e.clientY)
        el.classList.add('lantern--tap')
        window.clearTimeout(timer)
        timer = window.setTimeout(() => el.classList.remove('lantern--tap'), 900)
      }
      window.addEventListener('pointerdown', onDown, { passive: true })
      return () => {
        window.removeEventListener('pointerdown', onDown)
        window.clearTimeout(timer)
        el.classList.remove('lantern--tap')
      }
    }

    let x = window.innerWidth * 0.5
    let y = window.innerHeight * 0.4
    let tx = x
    let ty = y
    let raf = 0

    const tick = () => {
      x = reduced ? tx : easeToward(x, tx)
      y = reduced ? ty : easeToward(y, ty)
      set(x, y)
      raf = x === tx && y === ty ? 0 : requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      if (!raf) raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [ref, coarse, reduced])

  return { coarse, reduced }
}
