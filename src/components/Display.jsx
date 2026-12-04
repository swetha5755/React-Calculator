import { formatDisplay } from '../utils/calculatorLogic'

// Shrinks the font as the number grows so it always fits the screen.
function getSizeClass(text) {
  if (text.length <= 9) return 'lg'
  if (text.length <= 12) return 'md'
  if (text.length <= 16) return 'sm'
  return 'xs'
}

export default function Display({ expression, value, error }) {
  const text = error ?? formatDisplay(value)
  const valueClass = error ? 'display__value display__value--error' : `display__value display__value--${getSizeClass(text)}`

  return (
    <div className="display">
      <p className="display__expression">{expression}</p>
      <p className={valueClass} role="status" aria-live="polite">
        {text}
      </p>
    </div>
  )
}
