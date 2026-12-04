import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import Button from './Button'
import Display from './Display'
import {
  ACTIONS,
  calculatorReducer,
  getActionLabel,
  initialState,
  keyToAction,
} from '../utils/calculatorLogic'
import '../styles/Calculator.css'

const digit = (d) => ({ label: d, action: { type: ACTIONS.DIGIT, digit: d }, variant: 'digit' })
const operator = (op, label, ariaLabel) => ({
  label,
  ariaLabel,
  action: { type: ACTIONS.OPERATOR, operator: op },
  variant: 'operator',
})

// The keypad, in reading order. Rendering it from data keeps the JSX short.
const KEYS = [
  { label: 'AC', ariaLabel: 'All clear', action: { type: ACTIONS.CLEAR }, variant: 'danger' },
  { label: 'DEL', ariaLabel: 'Delete', action: { type: ACTIONS.DELETE }, variant: 'function' },
  { label: '%', ariaLabel: 'Percent', action: { type: ACTIONS.PERCENT }, variant: 'function' },
  operator('/', '÷', 'Divide'),
  digit('7'), digit('8'), digit('9'),
  operator('*', '×', 'Multiply'),
  digit('4'), digit('5'), digit('6'),
  operator('-', '−', 'Subtract'),
  digit('1'), digit('2'), digit('3'),
  operator('+', '+', 'Add'),
  { ...digit('0'), wide: true },
  { label: '.', ariaLabel: 'Decimal point', action: { type: ACTIONS.DECIMAL }, variant: 'digit' },
  { label: '=', ariaLabel: 'Equals', action: { type: ACTIONS.EQUALS }, variant: 'equals' },
]

export default function Calculator() {
  const [state, dispatch] = useReducer(calculatorReducer, initialState)
  const [activeKey, setActiveKey] = useState(null) // briefly highlights a key pressed on the keyboard
  const flashTimer = useRef(null)

  const flash = useCallback((label) => {
    setActiveKey(label)
    clearTimeout(flashTimer.current)
    flashTimer.current = setTimeout(() => setActiveKey(null), 120)
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return // leave browser shortcuts alone
      const action = keyToAction(event.key)
      if (!action) return

      event.preventDefault() // stops "/" opening quick-find and Enter re-clicking a focused button
      dispatch(action)
      flash(getActionLabel(action))
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      clearTimeout(flashTimer.current)
    }
  }, [flash])

  return (
    <div className="calculator">
      <Display expression={state.expression} value={state.current} error={state.error} />
      <div className="keypad">
        {KEYS.map(({ label, action, variant, ariaLabel, wide }) => (
          <Button
            key={label}
            label={label}
            ariaLabel={ariaLabel}
            variant={variant}
            wide={wide}
            isActive={activeKey === label}
            onClick={() => dispatch(action)}
          />
        ))}
      </div>
    </div>
  )
}
