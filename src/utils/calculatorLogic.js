/**
 * Pure calculator logic. No React in here, so it is easy to read and to test.
 *
 * State shape:
 *   current         string   the number being typed (or the last result)
 *   previous        string?  the left-hand operand once an operator is chosen
 *   operator        string?  one of '+', '-', '*', '/'
 *   overwrite       boolean  the next digit replaces `current` instead of appending
 *   awaitingOperand boolean  an operator was just pressed and no digit has followed
 *   expression      string   the small line above the result, e.g. "12 ×"
 *   error           string?  a message shown instead of the number
 */

export const MAX_DIGITS = 12

export const ACTIONS = {
  DIGIT: 'digit',
  DECIMAL: 'decimal',
  OPERATOR: 'operator',
  EQUALS: 'equals',
  CLEAR: 'clear',
  DELETE: 'delete',
  PERCENT: 'percent',
}

// Internal operator -> symbol shown on screen and on the keys.
export const OPERATOR_SYMBOLS = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
}

export const initialState = {
  current: '0',
  previous: null,
  operator: null,
  overwrite: false,
  awaitingOperand: false,
  expression: '',
  error: null,
}

/* ---------- Formatting ---------- */

/** Turns a number into a short string, avoiding float noise like 0.30000000000000004. */
export function formatResult(n) {
  if (n === 0) return '0' // also turns -0 into 0
  const abs = Math.abs(n)
  if (abs >= 1e12 || abs < 1e-9) {
    // Very large or very small: scientific notation with trailing zeros trimmed.
    return n.toExponential(6).replace(/\.?0+e/, 'e')
  }
  return String(parseFloat(n.toPrecision(12)))
}

/** Adds thousands separators for display only: "1234567.5" -> "1,234,567.5". */
export function formatDisplay(value) {
  if (value.includes('e')) return value
  const [integer, fraction] = value.split('.')
  const negative = integer.startsWith('-')
  const digits = negative ? integer.slice(1) : integer
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${negative ? '-' : ''}${grouped}${fraction !== undefined ? `.${fraction}` : ''}`
}

const stripTrailingDot = (value) => (value.endsWith('.') ? value.slice(0, -1) : value)
const countDigits = (value) => value.replace(/\D/g, '').length

/* ---------- Math ---------- */

/** Returns `{ value }` on success or `{ error }` for bad input. */
export function calculate(a, b, operator) {
  const x = Number(a)
  const y = Number(b)
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { error: 'Invalid input' }

  let result
  switch (operator) {
    case '+':
      result = x + y
      break
    case '-':
      result = x - y
      break
    case '*':
      result = x * y
      break
    case '/':
      if (y === 0) return { error: 'Cannot divide by zero' }
      result = x / y
      break
    default:
      return { error: 'Invalid input' }
  }

  if (!Number.isFinite(result)) return { error: 'Result too large' }
  return { value: formatResult(result) }
}

/* ---------- Reducer ---------- */

function errorState(message, expression = '') {
  return { ...initialState, error: message, expression }
}

function describe(previous, operator) {
  return `${formatDisplay(stripTrailingDot(previous))} ${OPERATOR_SYMBOLS[operator]}`
}

export function calculatorReducer(state, action) {
  if (action.type === ACTIONS.CLEAR) return initialState

  // After an error only AC, a digit or a decimal point do anything.
  if (state.error) {
    if (action.type === ACTIONS.DIGIT || action.type === ACTIONS.DECIMAL) {
      state = initialState
    } else {
      return state
    }
  }

  switch (action.type) {
    case ACTIONS.DIGIT: {
      if (!/^\d$/.test(action.digit)) return state // ignore anything that is not 0-9

      if (state.overwrite) {
        return {
          ...state,
          current: action.digit,
          overwrite: false,
          awaitingOperand: false,
          // After "=" the old expression is cleared; mid-calculation it stays.
          expression: state.operator ? state.expression : '',
        }
      }
      if (state.current === '0') {
        return action.digit === '0' ? state : { ...state, current: action.digit }
      }
      if (countDigits(state.current) >= MAX_DIGITS) return state
      return { ...state, current: state.current + action.digit }
    }

    case ACTIONS.DECIMAL: {
      if (state.overwrite) {
        return { ...state, current: '0.', overwrite: false, awaitingOperand: false, expression: state.operator ? state.expression : '' }
      }
      if (state.current.includes('.') || countDigits(state.current) >= MAX_DIGITS) return state
      return { ...state, current: `${state.current}.` }
    }

    case ACTIONS.OPERATOR: {
      const { operator } = action
      if (!(operator in OPERATOR_SYMBOLS)) return state

      // Pressed two operators in a row: swap the operator.
      if (state.awaitingOperand) {
        return { ...state, operator, expression: describe(state.previous, operator) }
      }

      // "2 + 3 +" : finish the first calculation, then continue with the new operator.
      if (state.operator && state.previous !== null) {
        const result = calculate(state.previous, state.current, state.operator)
        if (result.error) return errorState(result.error, `${describe(state.previous, state.operator)} ${formatDisplay(stripTrailingDot(state.current))} =`)
        return {
          ...state,
          current: result.value,
          previous: result.value,
          operator,
          overwrite: true,
          awaitingOperand: true,
          expression: describe(result.value, operator),
        }
      }

      const previous = stripTrailingDot(state.current)
      return { ...state, previous, operator, overwrite: true, awaitingOperand: true, expression: describe(previous, operator) }
    }

    case ACTIONS.EQUALS: {
      if (!state.operator || state.previous === null) return state
      const operand = stripTrailingDot(state.current)
      const expression = `${describe(state.previous, state.operator)} ${formatDisplay(operand)} =`
      const result = calculate(state.previous, operand, state.operator)
      if (result.error) return errorState(result.error, expression)
      return { ...initialState, current: result.value, overwrite: true, expression }
    }

    case ACTIONS.PERCENT: {
      if (state.awaitingOperand) return state
      const value = Number(state.current)
      if (!Number.isFinite(value)) return state

      // "200 + 10 %" means 10% of 200, like most pocket calculators.
      const isRelative = state.operator === '+' || state.operator === '-'
      const percent = isRelative && state.previous !== null ? (Number(state.previous) * value) / 100 : value / 100

      return { ...state, current: formatResult(percent), overwrite: true, awaitingOperand: false }
    }

    case ACTIONS.DELETE: {
      if (state.overwrite) return state // a finished result or pending operator cannot be edited
      const next = state.current.slice(0, -1)
      return { ...state, current: next === '' || next === '-' ? '0' : next }
    }

    default:
      return state
  }
}

/* ---------- Keyboard ---------- */

/** Maps a KeyboardEvent.key to a calculator action, or null if the key is not used. */
export function keyToAction(key) {
  if (/^\d$/.test(key)) return { type: ACTIONS.DIGIT, digit: key }
  switch (key) {
    case '.':
    case ',':
      return { type: ACTIONS.DECIMAL }
    case '+':
    case '-':
    case '*':
    case '/':
      return { type: ACTIONS.OPERATOR, operator: key }
    case 'x':
    case 'X':
      return { type: ACTIONS.OPERATOR, operator: '*' }
    case 'Enter':
    case '=':
      return { type: ACTIONS.EQUALS }
    case 'Backspace':
      return { type: ACTIONS.DELETE }
    case 'Escape':
    case 'Delete':
    case 'c':
    case 'C':
      return { type: ACTIONS.CLEAR }
    case '%':
      return { type: ACTIONS.PERCENT }
    default:
      return null
  }
}

/** The on-screen key label for an action, used to flash the matching button. */
export function getActionLabel(action) {
  switch (action.type) {
    case ACTIONS.DIGIT:
      return action.digit
    case ACTIONS.DECIMAL:
      return '.'
    case ACTIONS.OPERATOR:
      return OPERATOR_SYMBOLS[action.operator]
    case ACTIONS.EQUALS:
      return '='
    case ACTIONS.CLEAR:
      return 'AC'
    case ACTIONS.DELETE:
      return 'DEL'
    case ACTIONS.PERCENT:
      return '%'
    default:
      return null
  }
}
