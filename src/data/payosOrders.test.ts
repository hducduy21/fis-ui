import { beforeEach, describe, expect, it } from 'vitest'
import { invoiceIdForOrder, rememberPayOsOrder } from './payosOrders'

describe('payosOrders', () => {
  beforeEach(() => localStorage.clear())

  it('maps an order code to its invoice', () => {
    rememberPayOsOrder(123, 'inv-a')
    expect(invoiceIdForOrder('123')).toBe('inv-a')
    expect(invoiceIdForOrder('999')).toBeNull()
    expect(invoiceIdForOrder(null)).toBeNull()
  })

  it('keeps only the 20 most recent orders and survives a corrupt value', () => {
    for (let i = 0; i < 25; i += 1) rememberPayOsOrder(i, `inv-${i}`)
    expect(invoiceIdForOrder('0')).toBeNull()
    expect(invoiceIdForOrder('24')).toBe('inv-24')
    localStorage.setItem('orivo_payos_orders', '[1,2]')
    expect(invoiceIdForOrder('24')).toBeNull()
  })
})
