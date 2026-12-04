import { describe, expect, it } from 'vitest'
import {
  ACTIONS,
  calculatorReducer,
  formatDisplay,
  initialState,
  keyToAction,
} from './calculatorLogic'

// Feeds a string like "12+3=" through the reducer using the keyboard mapping.
const type = (keys, state = initialState) =>
  [...keys].reduce((s, key) => {
    const action = keyToAction(key)
    return action ? calculatorReducer(s, action) : s
  }, state)

const result = (keys) => {
  const s = type(keys)
  return s.error ?? s.current
}

describe('basic arithmetic', () => {
  it('adds', () => expect(result('2+3=')).toBe('5'))
  it('subtracts', () => expect(result('9-4=')).toBe('5'))
  it('multiplies', () => expect(result('6*7=')).toBe('42'))
  it('divides', () => expect(result('8/2=')).toBe('4'))
  it('returns negative results', () => expect(result('3-8=')).toBe('-5'))
  it('handles multi-digit numbers', () => expect(result('123+456=')).toBe('579'))
})

describe('decimals', () => {
  it('adds decimals without float noise', () => expect(result('0.1+0.2=')).toBe('0.3'))
  it('starts a number with a decimal point', () => expect(result('.5+.5=')).toBe('1'))
  it('ignores a second decimal point', () => expect(type('1.2.3').current).toBe('1.23'))
  it('divides to a decimal', () => expect(result('1/4=')).toBe('0.25'))
  it('rounds repeating decimals', () => expect(result('1/3=')).toBe('0.333333333333'))
})

describe('chaining and operator handling', () => {
  it('chains operations left to right', () => expect(result('2+3*4=')).toBe('20'))
  it('replaces an operator pressed twice', () => expect(result('5+*3=')).toBe('15'))
  it('uses the current value when = follows an operator', () => expect(result('5+=')).toBe('10'))
  it('continues from a result', () => expect(result('2+3=*4=')).toBe('20'))
  it('starts fresh when a digit follows a result', () => expect(result('2+3=7')).toBe('7'))
  it('does nothing when = is pressed with no operator', () => expect(result('5=')).toBe('5'))
  it('shows the running expression', () => {
    expect(type('12*').expression).toBe('12 ×')
    expect(type('12*3=').expression).toBe('12 × 3 =')
  })
})

describe('percentage', () => {
  it('converts a number to a percentage', () => expect(result('50%')).toBe('0.5'))
  it('adds a percentage of the first number', () => expect(result('200+10%=')).toBe('220'))
  it('subtracts a percentage of the first number', () => expect(result('200-10%=')).toBe('180'))
  it('multiplies by a percentage', () => expect(result('200*10%=')).toBe('20'))
  it('ignores % right after an operator', () => expect(type('5+%').current).toBe('5'))
})

describe('delete and clear', () => {
  it('removes digits one at a time', () => {
    let s = type('123')
    s = calculatorReducer(s, { type: ACTIONS.DELETE })
    expect(s.current).toBe('12')
    s = calculatorReducer(s, { type: ACTIONS.DELETE })
    s = calculatorReducer(s, { type: ACTIONS.DELETE })
    expect(s.current).toBe('0')
  })
  it('does not edit a finished result', () => {
    const s = calculatorReducer(type('2+3='), { type: ACTIONS.DELETE })
    expect(s.current).toBe('5')
  })
  it('clears everything', () => {
    expect(calculatorReducer(type('2+3'), { type: ACTIONS.CLEAR })).toEqual(initialState)
  })
})

describe('invalid input and errors', () => {
  it('reports division by zero', () => expect(result('5/0=')).toBe('Cannot divide by zero'))
  it('reports division by zero when chaining', () => expect(type('5/0+').error).toBe('Cannot divide by zero'))
  it('recovers from an error with a digit', () => expect(type('5/0=7').current).toBe('7'))
  it('ignores operators while in an error', () => expect(type('5/0=+').error).toBe('Cannot divide by zero'))
  it('recovers from an error with AC', () => {
    const s = calculatorReducer(type('5/0='), { type: ACTIONS.CLEAR })
    expect(s).toEqual(initialState)
  })
  it('ignores non-digit input', () => {
    expect(calculatorReducer(initialState, { type: ACTIONS.DIGIT, digit: 'a' })).toBe(initialState)
    expect(calculatorReducer(initialState, { type: ACTIONS.DIGIT, digit: '12' })).toBe(initialState)
  })
  it('ignores unknown operators and actions', () => {
    expect(calculatorReducer(initialState, { type: ACTIONS.OPERATOR, operator: '^' })).toBe(initialState)
    expect(calculatorReducer(initialState, { type: 'nope' })).toBe(initialState)
  })
  it('reports overflow instead of Infinity', () => {
    const big = '9'.repeat(12)
    let s = type(big)
    // Keep multiplying until the result no longer fits in a double.
    for (let i = 0; i < 40 && !s.error; i += 1) s = type(`*${big}=`, s)
    expect(s.error).toBe('Result too large')
  })
})

describe('input limits', () => {
  it('limits the number of digits', () => expect(type('1'.repeat(20)).current).toBe('1'.repeat(12)))
  it('avoids leading zeros', () => expect(type('0007').current).toBe('7'))
  it('keeps 0. when typing zero then decimal', () => expect(type('0.5').current).toBe('0.5'))
})

describe('large and small results', () => {
  it('uses scientific notation for very large results', () => expect(result('999999999999*999999999999=')).toBe('1e+24'))
  it('uses scientific notation for tiny results', () => expect(result('1/999999999999=')).toBe('1e-12'))
})

describe('formatDisplay', () => {
  it('adds thousands separators', () => expect(formatDisplay('1234567.89')).toBe('1,234,567.89'))
  it('handles negatives', () => expect(formatDisplay('-1234')).toBe('-1,234'))
  it('keeps a trailing decimal point', () => expect(formatDisplay('12.')).toBe('12.'))
  it('leaves scientific notation alone', () => expect(formatDisplay('1e+24')).toBe('1e+24'))
})

describe('keyToAction', () => {
  it('maps supported keys', () => {
    expect(keyToAction('7')).toEqual({ type: ACTIONS.DIGIT, digit: '7' })
    expect(keyToAction('x')).toEqual({ type: ACTIONS.OPERATOR, operator: '*' })
    expect(keyToAction('Enter')).toEqual({ type: ACTIONS.EQUALS })
    expect(keyToAction('Backspace')).toEqual({ type: ACTIONS.DELETE })
    expect(keyToAction('Escape')).toEqual({ type: ACTIONS.CLEAR })
    expect(keyToAction('%')).toEqual({ type: ACTIONS.PERCENT })
  })
  it('returns null for unsupported keys', () => {
    expect(keyToAction('q')).toBeNull()
    expect(keyToAction('Shift')).toBeNull()
  })
})
