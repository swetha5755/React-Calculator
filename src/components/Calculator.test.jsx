import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Calculator from './Calculator'

const display = () => screen.getByRole('status')
const press = (user, ...names) => names.reduce((p, name) => p.then(() => user.click(screen.getByRole('button', { name }))), Promise.resolve())

describe('<Calculator />', () => {
  it('starts at 0', () => {
    render(<Calculator />)
    expect(display()).toHaveTextContent('0')
  })

  it('calculates with mouse clicks', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await press(user, '1', '2', 'Add', '3', 'Equals')
    expect(display()).toHaveTextContent('15')
    expect(screen.getByText('12 + 3 =')).toBeInTheDocument()
  })

  it('supports every operator button', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await press(user, '8', 'Add', '2', 'Equals')
    expect(display()).toHaveTextContent('10')
    await press(user, 'Subtract', '4', 'Equals')
    expect(display()).toHaveTextContent('6')
    await press(user, 'Multiply', '5', 'Equals')
    expect(display()).toHaveTextContent('30')
    await press(user, 'Divide', '4', 'Equals')
    expect(display()).toHaveTextContent('7.5')
  })

  it('handles decimals, percent, delete and AC buttons', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await press(user, '1', 'Decimal point', '5')
    expect(display()).toHaveTextContent('1.5')
    await press(user, 'Delete')
    expect(display()).toHaveTextContent('1.')
    await press(user, 'All clear', '5', '0', 'Percent')
    expect(display()).toHaveTextContent('0.5')
    await press(user, 'All clear')
    expect(display()).toHaveTextContent('0')
  })

  it('shows an error for division by zero and recovers', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await press(user, '5', 'Divide', '0', 'Equals')
    expect(display()).toHaveTextContent('Cannot divide by zero')
    await press(user, 'All clear')
    expect(display()).toHaveTextContent('0')
  })

  it('formats large numbers with separators', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await press(user, '1', '2', '3', '4', '5', '6', '7')
    expect(display()).toHaveTextContent('1,234,567')
  })

  it('works with the keyboard', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('12*3{Enter}')
    expect(display()).toHaveTextContent('36')
    await user.keyboard('{Backspace}')
    expect(display()).toHaveTextContent('36') // results are not editable
    await user.keyboard('/0{Enter}')
    expect(display()).toHaveTextContent('Cannot divide by zero')
    await user.keyboard('{Escape}')
    expect(display()).toHaveTextContent('0')
    await user.keyboard('50%')
    expect(display()).toHaveTextContent('0.5')
  })

  it('ignores keyboard shortcuts with modifier keys', async () => {
    const user = userEvent.setup()
    render(<Calculator />)
    await user.keyboard('{Control>}5{/Control}')
    expect(display()).toHaveTextContent('0')
  })
})
