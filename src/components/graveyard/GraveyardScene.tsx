import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import AmbientCanvas from '../atmosphere/AmbientCanvas'
import Fog from '../atmosphere/Fog'
import Bats from '../atmosphere/Bats'
import { IronFence } from '../atmosphere/Silhouettes'
import { HillsFar, HillsNear, TreeLine } from './SceneArt'
import { useParallax } from '../../hooks/useParallax'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { layoutGraves, type GravePosition } from '../../utils/layout'
import { layerWidth } from '../../utils/parallax'
import '../atmosphere/atmosphere.css'
import './scene.css'

interface Props<T> {
  items: T[]
  getKey: (item: T) => string | number
  renderItem: (item: T, index: number, pos: GravePosition) => ReactNode
  /** Rendered above the scene, outside the scrolling world (stats header, controls). */
  overlay?: ReactNode
}

/**
 * Wide horizontally scrollable graveyard with parallax depth:
 * far hills (0.12) -> near hills (0.28) -> tree line (0.5) -> fence (0.75)
 * -> tombstones (1.0, native scroll) -> front ground fog (1.35).
 */
export default function GraveyardScene<T>({ items, getKey, renderItem, overlay }: Props<T>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [viewport, setViewport] = useState(typeof window === 'undefined' ? 1200 : window.innerWidth)
  const [touched, setTouched] = useState(false)

  const { positions, width: contentWidth } = useMemo(() => layoutGraves(items.length), [items.length])
  const world = Math.max(contentWidth, viewport)

  useParallax(rootRef, scrollerRef, { mouse: !reduced })

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const measure = () => setViewport(el.clientWidth || window.innerWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Let the mouse wheel travel the graveyard sideways when there is nothing to scroll vertically.
  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      if (el.scrollHeight > el.clientHeight + 1) return
      el.scrollLeft += e.deltaY
      e.preventDefault()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const layer = (factor: number, mouse: number) => ({
    'data-parallax': '',
    'data-factor': factor,
    'data-mouse': mouse,
    style: { width: layerWidth(viewport, world, factor), left: -40 },
  })

  const scrollable = world > viewport + 8

  return (
    <div ref={rootRef} className="gy">
      <div className="gy__sky" aria-hidden="true" />
      <AmbientCanvas stars motes />
      <Bats />
      <div className="gy__moon" aria-hidden="true" {...{ 'data-parallax': '', 'data-factor': 0.03, 'data-mouse': -6 }}>
        <div className="night__moon-disc" />
      </div>

      <div className="gy__layer gy__layer--hills-far" aria-hidden="true" {...layer(0.12, 10)}>
        <HillsFar id="gy-hills-far" />
      </div>
      <div className="gy__layer gy__layer--hills-near" aria-hidden="true" {...layer(0.28, 18)}>
        <HillsNear id="gy-hills-near" />
      </div>
      <div className="gy__layer gy__layer--trees" aria-hidden="true" {...layer(0.5, 28)}>
        <TreeLine id="gy-trees" />
      </div>
      <div className="gy__layer gy__layer--fence" aria-hidden="true" {...layer(0.75, 36)}>
        <IronFence />
      </div>
      <Fog layers={1} className="gy__fog-back" />

      <div
        ref={scrollerRef}
        className="gy__scroller"
        tabIndex={0}
        role="region"
        aria-label="Graveyard. Scroll sideways to explore."
        onScroll={() => !touched && setTouched(true)}
      >
        <div className="gy__world" style={{ width: world }}>
          <div className="gy__ground" aria-hidden="true" />
          {items.map((item, i) => (
            <div
              key={getKey(item)}
              className={`gy__slot gy__slot--row${positions[i].row}`}
              style={{
                left: positions[i].x,
                bottom: `calc(var(--row${positions[i].row}-bottom) + ${positions[i].jitterY}px)`,
                transform: `scale(${positions[i].scale})`,
                zIndex: positions[i].row === 1 ? 1 : 2,
              }}
            >
              {renderItem(item, i, positions[i])}
            </div>
          ))}
        </div>
      </div>

      <div className="gy__layer gy__layer--fog-front" aria-hidden="true" {...layer(1.35, 50)}>
        <Fog layers={2} />
      </div>

      {scrollable && !touched && (
        <p className="gy__hint" aria-hidden="true">
          Wander the graveyard &rarr;
        </p>
      )}
      <div className="gy__overlay">{overlay}</div>
    </div>
  )
}
