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
    expect(formatMoneyInput('2.000,505', 'USD', '2.000,50')).toBe('2.000,505')
    expect(parseMoneyInput('2.000,505', 'USD')).toBeNaN()
    expect(parseMoneyInput('2.000,50', 'USD')).toBe(2000.5)
    expect(parseMoneyInput('2.000,50', 'VND')).toBeNaN()
    expect(parseMoneyInput('', 'VND')).toBeUndefined()
    expect(amountToInput(2000.5)).toBe('2.000,5')
  })

  it('flags decimals only for VND', () => {
    expect(hasInvalidDecimals(100.5, 'VND')).toBe(true)
    expect(hasInvalidDecimals(100, 'VND')).toBe(false)
    expect(hasInvalidDecimals(100.5, 'USD')).toBe(false)
  })
})

/** Key by key, as a browser feeds a controlled input. */
const type = (keys: string, currency: string, start = '') =>
  [...keys].reduce((text, key) => formatMoneyInput(text + key, currency, text), start)

describe('money input typed key by key (BUG-090)', () => {
  it.each(['25.000.000', '25,000,000', '25000000', '25.000000', '25000.000'])(
    'reads VND %s as 25 million',
    (keys) => {
      expect(type(keys, 'VND')).toBe('25.000.000')
      expect(parseMoneyInput(type(keys, 'VND'), 'VND')).toBe(25000000)
    },
  )

  it.each(['-1', '100.5', '100,5', '25.00', '25,000.0', '1.000.00', '100.5000.', '1..000'])(
    'never reads VND %s as an amount',
    (keys) => {
      expect(parseMoneyInput(type(keys, 'VND'), 'VND')).toBeNaN()
    },
  )

  it.each([
    ['25.000.000', 25000000],
    ['25.000,5', 25000.5],
    ['2000,50', 2000.5],
    ['100,5', 100.5],
  ])('reads USD %s', (keys, amount) => {
    expect(parseMoneyInput(type(keys, 'USD'), 'USD')).toBe(amount)
  })

  it.each(['-1', '100.5', '100.50', '25,000', '25,000,000', '1,005', '1,5,'])(
    'never reads USD %s as another amount',
    (keys) => {
      expect(parseMoneyInput(type(keys, 'USD'), 'USD')).toBeNaN()
    },
  )

  it('regroups after deleting and inserting digits', () => {
    expect(formatMoneyInput('10.00', 'VND', '10.000')).toBe('1.000')
    expect(formatMoneyInput('25.000.', 'VND', '25.000.0')).toBe('25.000.')
    expect(formatMoneyInput('25.000', 'VND', '25.000.')).toBe('25.000')
    expect(formatMoneyInput('25.0', 'VND', '25.00')).toBe('25.0')
    expect(formatMoneyInput('1.5000', 'VND', '1.000')).toBe('15.000')
    expect(formatMoneyInput('1.00,50', 'USD', '1.000,50')).toBe('100,50')
  })

  it.each(['-1', '100.5', '5 USD', '1e3', '25,00'])('keeps pasted %s as is', (raw) => {
    expect(formatMoneyInput(raw, 'VND')).toBe(raw)
    expect(parseMoneyInput(raw, 'VND')).toBeNaN()
  })

  it('accepts pasted grouped amounts', () => {
    expect(formatMoneyInput('25,000,000', 'VND')).toBe('25.000.000')
    expect(formatMoneyInput('25.000.000', 'USD')).toBe('25.000.000')
  })
})
