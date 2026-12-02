import { useRef, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import NightScene from '../atmosphere/NightScene'
import Crows from '../atmosphere/Crows'
import FlickerTitle, { titleDuration } from './FlickerTitle'
import StoneSlabInput from './StoneSlabInput'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import './landing.css'

const TITLE = 'GitHub Graveyard'

interface Props {
  onSubmit: (username: string) => void
  /** Pre-fill, e.g. after an error sends the user back. */
  initialValue?: string
}

export default function Landing({ onSubmit, initialValue = '' }: Props) {
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const reduced = useReducedMotion()
  const after = reduced ? 0 : titleDuration(TITLE)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const name = value.trim()
    if (!name) {
      setError('A grave needs a name.')
      inputRef.current?.focus()
      return
    }
    setError(null)
    onSubmit(name)
  }

  const fadeIn = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
        }

  return (
    <div className="landing">
      <NightScene enter />
      <Crows />
      <div className="landing__vignette" aria-hidden="true" />
      <main id="main" className="landing__content">
        <motion.p className="landing__welcome" {...fadeIn(1.0)}>
          <span aria-hidden="true" className="landing__rule" />
          Welcome to
          <span aria-hidden="true" className="landing__rule" />
        </motion.p>
        <FlickerTitle text={TITLE} />
        <motion.p className="landing__tagline" {...fadeIn(after - 0.4)}>
          Every developer has a graveyard. Let&apos;s visit yours.
        </motion.p>
        <motion.form className="landing__form" onSubmit={submit} noValidate {...fadeIn(after)}>
          <StoneSlabInput
            ref={inputRef}
            value={value}
            error={error}
            onChange={(v) => {
              setValue(v)
              if (error) setError(null)
            }}
          />
          <button type="submit" className="dig-button">
            <span className="dig-button__text">Dig up my projects</span>
          </button>
        </motion.form>
      </main>
    </div>
  )
}
