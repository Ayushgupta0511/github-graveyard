import { forwardRef, useId } from 'react'

interface Props {
  value: string
  onChange: (v: string) => void
  error?: string | null
}

/** Username field styled as an engraved stone slab. */
const StoneSlabInput = forwardRef<HTMLInputElement, Props>(function StoneSlabInput(
  { value, onChange, error },
  ref,
) {
  const id = useId()
  const errId = `${id}-err`
  return (
    <div className="slab-wrap">
      <label htmlFor={id} className="slab-label">
        GitHub username
      </label>
      <div className={`slab ${error ? 'slab--error' : ''}`}>
        <span className="slab__rivet slab__rivet--l" aria-hidden="true" />
        <span className="slab__rivet slab__rivet--r" aria-hidden="true" />
        <input
          id={id}
          ref={ref}
          className="slab__input"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="octocat"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={40}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
        />
      </div>
      <p id={errId} className="slab-error" role="alert">
        {error ?? ''}
      </p>
    </div>
  )
})

export default StoneSlabInput
