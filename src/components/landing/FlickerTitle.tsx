import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface Props {
  text: string
  /** Seconds before the first letter appears. */
  delay?: number
}

const STEP = 0.09

/** Gothic title that appears letter by letter with a flicker, then glows softly. */
export default function FlickerTitle({ text, delay = 1.6 }: Props) {
  const reduced = useReducedMotion()

  return (
    <h1 className="flicker-title" aria-label={text}>
      <span className="flicker-title__glow" aria-hidden="true">
        {Array.from(text).map((ch, i) =>
          ch === ' ' ? (
            <span key={i} className="flicker-title__space"> </span>
          ) : (
            <motion.span
              key={i}
              className="flicker-title__letter"
              initial={reduced ? false : { opacity: 0, y: 14, filter: 'blur(6px)' }}
              animate={
                reduced
                  ? undefined
                  : {
                      opacity: [0, 1, 0.25, 1, 0.55, 1],
                      y: 0,
                      filter: 'blur(0px)',
                    }
              }
              transition={{
                delay: delay + i * STEP,
                duration: 0.9,
                times: [0, 0.2, 0.4, 0.6, 0.8, 1],
                ease: 'easeOut',
              }}
            >
              {ch}
            </motion.span>
          ),
        )}
      </span>
    </h1>
  )
}

/** Total seconds the title takes to finish appearing. */
export function titleDuration(text: string, delay = 1.6): number {
  return delay + text.length * STEP + 0.9
}
