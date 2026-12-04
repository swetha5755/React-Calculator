/**
 * A single calculator key.
 * variant: 'digit' | 'function' | 'operator' | 'equals' | 'danger'
 */
export default function Button({ label, onClick, variant = 'digit', ariaLabel, wide = false, isActive = false }) {
  const className = ['key', `key--${variant}`, wide && 'key--wide', isActive && 'is-active'].filter(Boolean).join(' ')

  return (
    <button type="button" className={className} onClick={onClick} aria-label={ariaLabel}>
      {label}
    </button>
  )
}
