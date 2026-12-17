/**
 * PayOS returns to `/app/payos/success?orderCode=…` but `InvoiceResponse` has no order code
 * (openapi `GET /api/invoices`). The PayOS modal remembers which invoice each created
 * `orderCode` belongs to, so the return page can poll that invoice (BUG-067).
 */
const KEY = 'orivo_payos_orders'
const MAX_ENTRIES = 20

type OrderMap = Record<string, string>

function read(): OrderMap {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const out: OrderMap = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

export function rememberPayOsOrder(orderCode: number | string, invoiceId: string): void {
  const map = read()
  delete map[String(orderCode)]
  map[String(orderCode)] = invoiceId
  const keys = Object.keys(map)
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES))) delete map[k]
  try {
    localStorage.setItem(KEY, JSON.stringify(map))
  } catch {
    // storage full/unavailable: the return page falls back to the payments link
  }
}

export function invoiceIdForOrder(orderCode: string | null): string | null {
  if (!orderCode) return null
  return read()[orderCode] ?? null
}
