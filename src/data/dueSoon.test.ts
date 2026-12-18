import { describe, expect, it } from 'vitest'
import type { InvoiceResponse } from '../api/types'
import { dueSoonInvoices } from './dueSoon'

const inv = (id: string, status: string, dueAt: string | null) =>
  ({ id, status, dueAt }) as InvoiceResponse

describe('dueSoonInvoices', () => {
  it('keeps only unpaid invoices, soonest due first, undated last', () => {
    const list = [
      inv('paid', 'PAID', '2026-01-01'),
      inv('none', 'PENDING', null),
      inv('late', 'PENDING', '2026-03-01'),
      inv('over', 'OVERDUE', '2026-02-01'),
    ]
    expect(dueSoonInvoices(list).map((i) => i.id)).toEqual(['over', 'late', 'none'])
  })

  it('does not mutate its input', () => {
    const list = [inv('b', 'PENDING', '2026-03-01'), inv('a', 'PENDING', '2026-02-01')]
    dueSoonInvoices(list)
    expect(list.map((i) => i.id)).toEqual(['b', 'a'])
  })

  it('is empty without unpaid invoices', () => {
    expect(dueSoonInvoices([inv('p', 'PAID', null)])).toEqual([])
  })
})
