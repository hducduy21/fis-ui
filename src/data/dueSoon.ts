import type { InvoiceResponse } from '../api/types'

/** Unpaid invoices ordered by due date (soonest first); invoices without a due date go last. */
export function dueSoonInvoices(invoices: InvoiceResponse[]): InvoiceResponse[] {
  return invoices
    .filter((inv) => inv.status === 'PENDING' || inv.status === 'OVERDUE')
    .sort((a, b) => {
      if (a.dueAt && b.dueAt) return a.dueAt.localeCompare(b.dueAt)
      return Number(!a.dueAt) - Number(!b.dueAt)
    })
}
