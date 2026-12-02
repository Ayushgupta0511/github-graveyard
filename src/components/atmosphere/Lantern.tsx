import { useRef } from 'react'
import { useLantern } from '../../hooks/useLantern'
import './lantern.css'

/**
 * Dark overlay with a moving hole of light. Sits above the scene and below the UI chrome,
 * so text controls stay readable while the world is dim except near the light.
 */
export default function Lantern() {
  const ref = useRef<HTMLDivElement>(null)
  const { coarse, reduced } = useLantern(ref)
  const mode = coarse ? 'ambient' : reduced ? 'soft' : 'follow'
  return <div ref={ref} className={`lantern lantern--${mode}`} aria-hidden="true" data-testid="lantern" />
}
