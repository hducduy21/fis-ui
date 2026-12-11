import { useEffect, useState } from 'react'
import { invoicesApi } from '../api/invoices'
import type { InvoiceResponse } from '../api/types'

/** `checking` while PENDING/OVERDUE or not yet loaded; `paid` only when the invoice is PAID. */
export type PayOsReturnState = 'checking' | 'paid' | 'timeout' | 'unknown'

export const PAYOS_POLL_INTERVAL_MS = 2500
export const PAYOS_POLL_TIMEOUT_MS = 60000

/**
 * Polls `GET /api/invoices` (the documented invoice read endpoint) for one invoice after the
 * PayOS return, every `intervalMs` until PAID or `timeoutMs` (BUG-067). Request errors are
 * retried until the timeout. An invoice missing from the caller's list -> `unknown`.
 */
export function usePayOsInvoiceStatus(
  invoiceId: string | null,
  intervalMs = PAYOS_POLL_INTERVAL_MS,
  timeoutMs = PAYOS_POLL_TIMEOUT_MS,
): { state: PayOsReturnState; invoice: InvoiceResponse | null } {
  const [result, setResult] = useState<{
    id: string
    state: PayOsReturnState
    invoice: InvoiceResponse | null
  } | null>(null)

  useEffect(() => {
    if (!invoiceId) return
    let alive = true
    let timer: number | undefined
    const deadline = Date.now() + timeoutMs
    const set = (state: PayOsReturnState, invoice: InvoiceResponse | null) =>
      setResult({ id: invoiceId, state, invoice })

    async function tick() {
      let invoice: InvoiceResponse | null = null
      try {
        const res = await invoicesApi.list()
        if (!alive) return
        if (res.success && res.data) {
          invoice = res.data.find((inv) => inv.id === invoiceId) ?? null
          if (!invoice) return set('unknown', null)
          if (invoice.status === 'PAID') return set('paid', invoice)
          set('checking', invoice)
        }
      } catch {
        if (!alive) return
      }
      if (Date.now() >= deadline) {
        set('timeout', invoice)
        return
      }
      timer = window.setTimeout(tick, intervalMs)
    }

    void tick()
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [invoiceId, intervalMs, timeoutMs])

  if (!invoiceId) return { state: 'unknown', invoice: null }
  if (!result || result.id !== invoiceId) return { state: 'checking', invoice: null }
  return { state: result.state, invoice: result.invoice }
}
