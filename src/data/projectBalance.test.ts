import { describe, expect, it } from 'vitest'
import type { ProjectSummaryResponse } from '../api/types'
import { invoiceTypeLabel } from './invoiceLabel'
import { outstandingBalance } from './outstandingBalance'
import { ownPaid, paidPercent } from './projectBalance'
import { adminProjectFlag } from './utils'

const project = (data: Partial<ProjectSummaryResponse>) =>
  ({ status: 'ACTIVE', price: 1000, paid: 500, dueDate: null, ...data }) as ProjectSummaryResponse

describe('balance with CR deposits', () => {
  it('excludes crPaid from the own paid amount', () => {
    expect(ownPaid({ paid: 700, crPaid: 200 })).toBe(500)
    expect(ownPaid({ paid: 700 })).toBe(700)
    expect(ownPaid({ paid: 0, crPaid: 100 })).toBe(0)
  })

  it('never exceeds 100 percent', () => {
    expect(paidPercent({ paid: 1500, crPaid: 100, price: 1000 })).toBe(100)
    expect(paidPercent({ paid: 700, crPaid: 200, price: 1000 })).toBe(50)
    expect(paidPercent({ paid: 700, price: null })).toBe(0)
  })

  it('keeps a balance due when only CR money covers the price', () => {
    const p = project({ paid: 1200, crPaid: 700 })
    expect(outstandingBalance([p])).toMatchObject({ kind: 'due', amount: 500 })
    expect(adminProjectFlag(p)).toBe('unpaid')
  })
})

describe('invoiceTypeLabel', () => {
  it('adds the CR code only for CR invoices', () => {
    expect(invoiceTypeLabel({ changeRequestCode: 'CR-01' }, 'Deposit (50%)', 'Deposit')).toBe(
      'Deposit · CR-01',
    )
    expect(invoiceTypeLabel({ changeRequestCode: null }, 'Deposit (50%)', 'Deposit')).toBe(
      'Deposit (50%)',
    )
  })
})
