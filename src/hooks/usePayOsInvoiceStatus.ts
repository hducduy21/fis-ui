import { useEffect, useState } from 'react'
import { invoicesApi } from '../api/invoices'
import type { InvoiceResponse } from '../api/types'

/** `checking` while PENDING/OVERDUE or not yet loaded; `paid` only when the invoice is PAID. */
export type PayOsReturnState = 'checking' | 'paid' | 'timeout' | 'unknown'

export const PAYOS_POLL_INTERVAL_MS = 2500
export const PAYOS_POLL_TIMEOUT_MS = 60000

/**
 * Polls `GET /api/invoices` for the invoice whose `orderCode` equals the PayOS return
 * `orderCode` (US-42; no local map needed), every `intervalMs` until PAID or `timeoutMs`
 * (BUG-067). Request errors are retried until the timeout. No invoice of the caller's list has
 * that code (unknown, replaced or someone else's) -> `unknown`.
 */
/** Positive integer order code from the return URL, else null. */
function parseOrderCode(raw: string | null): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null
  const n = Number(raw)
  return Number.isSafeInteger(n) && n > 0 ? n : null
}

export function usePayOsInvoiceStatus(
  orderCode: string | null,
  intervalMs = PAYOS_POLL_INTERVAL_MS,
  timeoutMs = PAYOS_POLL_TIMEOUT_MS,
): { state: PayOsReturnState; invoice: InvoiceResponse | null } {
  const [result, setResult] = useState<{
    code: number
    state: PayOsReturnState
    invoice: InvoiceResponse | null
  } | null>(null)

  const code = parseOrderCode(orderCode)

  useEffect(() => {
    if (code === null) return
    let alive = true
    let timer: number | undefined
    const deadline = Date.now() + timeoutMs
    const set = (state: PayOsReturnState, invoice: InvoiceResponse | null) =>
      setResult({ code: code as number, state, invoice })

    async function tick() {
      let invoice: InvoiceResponse | null = null
      try {
        const res = await invoicesApi.list()
        if (!alive) return
        if (res.success && res.data) {
          invoice = res.data.find((inv) => inv.orderCode === code) ?? null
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
  }, [code, intervalMs, timeoutMs])

  if (code === null) return { state: 'unknown', invoice: null }
  if (!result || result.code !== code) return { state: 'checking', invoice: null }
  return { state: result.state, invoice: result.invoice }
}
