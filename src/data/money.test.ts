import { describe, expect, it } from 'vitest'
import {
  amountToInput,
  depositOf,
  formatMoney,
  formatMoneyInput,
  formatTotals,
  hasInvalidDecimals,
  parseMoneyInput,
  sumByCurrency,
} from './money'

describe('money', () => {
  it('formats VND without decimals and USD with two', () => {
    expect(formatMoney(50000000, 'VND')).toBe('50.000.000 VND')
    expect(formatMoney(2000, 'USD')).toBe('2.000,00 USD')
    expect(formatMoney(1000, null)).toBe('1.000 VND')
  })

  it('rounds the deposit half-up per currency', () => {
    expect(depositOf(1000001, 'VND')).toBe(500001)
    expect(depositOf(100.01, 'USD')).toBe(50.01)
  })

  it('never adds different currencies together', () => {
    const totals = sumByCurrency(
      [
        { currency: 'USD', a: 0.1 },
        { currency: null, a: 5 },
        { currency: 'USD', a: 0.2 },
      ],
      (i) => i.a,
    )
    expect(totals).toEqual([
      ['VND', 5],
      ['USD', 0.3],
    ])
    expect(formatTotals(totals)).toBe('5 VND · 0,30 USD')
    expect(formatTotals([])).toBe('0 VND')
  })

  it('formats and parses input with decimals', () => {
    expect(formatMoneyInput('2.000,505', '2.000,50')).toBe('2.000,50')
    expect(formatMoneyInput('2.000.')).toBe('2.000,')
    expect(parseMoneyInput('2.000,50')).toBe(2000.5)
    expect(parseMoneyInput('')).toBeUndefined()
    expect(amountToInput(2000.5)).toBe('2.000,5')
  })

  it('flags decimals only for VND', () => {
    expect(hasInvalidDecimals(100.5, 'VND')).toBe(true)
    expect(hasInvalidDecimals(100, 'VND')).toBe(false)
    expect(hasInvalidDecimals(100.5, 'USD')).toBe(false)
  })
})

describe('money input rejects what it cannot read (BUG-090)', () => {
  it.each(['-1', '100.5', '1,000,000', '2000,505', '5 USD', '1e3'])('keeps %s as typed', (raw) => {
    expect(formatMoneyInput(raw)).toBe(raw)
    expect(formatMoneyInput(raw, '2.000')).toBe(raw)
    expect(parseMoneyInput(raw)).toBeNaN()
  })

  it('never drops the sign while typing', () => {
    const minus = formatMoneyInput('-', '')
    expect(formatMoneyInput(`${minus}1`, minus)).toBe('-1')
  })

  it('keeps regrouping typed and deleted digits', () => {
    const type = (keys: string) =>
      [...keys].reduce((text, key) => formatMoneyInput(text + key, text), '')
    expect(type('1000000')).toBe('1.000.000')
    expect(type('100.5')).toBe('100,5')
    expect(formatMoneyInput('1.00', '1.005')).toBe('100')
    expect(formatMoneyInput('21.005', '1.005')).toBe('21.005')
    expect(formatMoneyInput('1.000.000')).toBe('1.000.000')
    expect(formatMoneyInput('5', '1.000')).toBe('5')
  })
})
