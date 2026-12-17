import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MoneyInput } from './MoneyInput'

describe('MoneyInput (BUG-090)', () => {
  afterEach(cleanup)

  it('reports NaN and shows an error instead of another amount', () => {
    const onChange = vi.fn()
    render(<MoneyInput currency="USD" value={1000} onChange={onChange} label="Budget" invalidText="Invalid" />)
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Budget' })
    fireEvent.change(input, { target: { value: '100.5' } })
    expect(input.value).toBe('100.5')
    expect(onChange).toHaveBeenLastCalledWith(NaN)
    expect(screen.getByRole('alert').textContent).toBe('Invalid')
    fireEvent.change(input, { target: { value: '100' } })
    expect(onChange).toHaveBeenLastCalledWith(100)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
