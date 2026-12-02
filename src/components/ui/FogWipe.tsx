import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import './fogwipe.css'

/** A wall of fog that sweeps across the screen while views swap underneath. Remount to replay. */
export default function FogWipe() {
  const reduced = useReducedMotion()
  if (reduced) return null
  return (
    <motion.div
      className="fogwipe"
      aria-hidden="true"
      initial={{ x: '-110%', opacity: 0.9 }}
      animate={{ x: ['-110%', '0%', '110%'], opacity: [0.9, 1, 0.9] }}
      transition={{ duration: 1.3, times: [0, 0.4, 1], ease: 'easeInOut' }}
    />
  )
}
