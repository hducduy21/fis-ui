import type { InvoiceResponse } from '../api/types'
import { businessToday, parseServerDate } from './serverDate'

/** An unpaid invoice is overdue when the server says so or its due day (business zone) has passed. */
export function isInvoiceOverdue(inv: InvoiceResponse, now: number = Date.now()): boolean {
  if (inv.status === 'OVERDUE') return true
  if (inv.status !== 'PENDING' || !inv.dueAt) return false
  const due = parseServerDate(inv.dueAt)
  if (Number.isNaN(due.getTime())) return false
  return businessToday(due.getTime()) < businessToday(now)
}

/** Unpaid invoices ordered by due date (soonest first); invoices without a due date go last. */
export function dueSoonInvoices(invoices: InvoiceResponse[]): InvoiceResponse[] {
  return invoices
    .filter((inv) => inv.status === 'PENDING' || inv.status === 'OVERDUE')
    .sort((a, b) => {
      if (a.dueAt && b.dueAt) return a.dueAt.localeCompare(b.dueAt)
      return Number(!a.dueAt) - Number(!b.dueAt)
    })
}
