interface Props {
  /** Play the "fog rolls in" entrance. */
  enter?: boolean
  /** Number of drifting layers (1-3). */
  layers?: 1 | 2 | 3
  className?: string
}

export default function Fog({ enter = false, layers = 3, className = '' }: Props) {
  return (
    <div className={`fog ${enter ? 'fog--enter' : ''} ${className}`} aria-hidden="true">
      {Array.from({ length: layers }, (_, i) => (
        <div key={i} className={`fog__layer fog__layer--${i + 1}`} />
      ))}
    </div>
  )
}
