import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { makeMotes, makeStars, particleCounts, stepMote } from '../../utils/particles'

interface Props {
  stars?: boolean
  motes?: boolean
}

/**
 * The single shared canvas: twinkling stars plus drifting fireflies and dust.
 * Pauses when the tab is hidden. With reduced motion it draws one static frame.
 */
export default function AmbientCanvas({ stars = true, motes = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let starList = makeStars(0)
    let moteList = makeMotes(0, 0)
    let raf = 0
    let last = performance.now()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const counts = particleCounts(width, height, reduced)
      starList = stars ? makeStars(counts.stars) : []
      moteList = motes ? makeMotes(counts.fireflies, counts.dust) : []
    }

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      const t = now / 1000
      ctx.clearRect(0, 0, width, height)

      for (const s of starList) {
        const tw = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase)
        ctx.globalAlpha = tw
        ctx.fillStyle = '#EDE7D9'
        ctx.beginPath()
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      for (const m of moteList) {
        if (!reduced) stepMote(m, dt, t)
        const x = m.x * width
        const y = m.y * height
        if (m.kind === 'firefly') {
          const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.4 + m.phase))
          const g = ctx.createRadialGradient(x, y, 0, x, y, m.r * 6)
          g.addColorStop(0, `rgba(124,255,178,${0.9 * pulse})`)
          g.addColorStop(1, 'rgba(124,255,178,0)')
          ctx.globalAlpha = 1
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(x, y, m.r * 6, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.globalAlpha = 0.25
          ctx.fillStyle = '#EDE7D9'
          ctx.beginPath()
          ctx.arc(x, y, m.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const loop = (now: number) => {
      draw(now)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      if (reduced) draw(last)
      else raf = requestAnimationFrame(loop)
    }
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf)
      else start()
    }

    resize()
    start()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduced, stars, motes])

  return <canvas ref={ref} className="ambient-canvas" aria-hidden="true" />
}
