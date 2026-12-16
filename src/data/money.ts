/** Currencies a new project can be created in. Older rows may carry others (EUR/SGD/AUD). */
export const PROJECT_CURRENCIES = ['VND', 'USD'] as const
export type ProjectCurrency = (typeof PROJECT_CURRENCIES)[number]

/** A missing currency means VND. */
export function currencyOf(currency: string | null | undefined): string {
  return currency || 'VND'
}

function decimalsOf(currency: string): number {
  return currency === 'VND' ? 0 : 2
}

// `de-DE` groups with `.` and uses `,` for decimals, which is the format for every currency here.
const NUMBER_FORMATS = [0, 2].map(
  (digits) =>
    new Intl.NumberFormat('de-DE', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }),
)

/** `50.000.000 VND`, `2.000,00 USD`. */
export function formatMoney(amount: number, currency?: string | null): string {
  const code = currencyOf(currency)
  return `${NUMBER_FORMATS[decimalsOf(code) ? 1 : 0].format(amount)} ${code}`
}

/** Half of the price, rounded half-up to the currency's precision (same rule as the backend). */
export function depositOf(price: number, currency?: string | null): number {
  const factor = 10 ** decimalsOf(currencyOf(currency))
  return Math.round((price / 2) * factor) / factor
}

/** Totals per currency; amounts of different currencies are never added together. VND comes first. */
export function sumByCurrency<T extends { currency?: string | null }>(
  items: T[],
  amount: (item: T) => number,
): [string, number][] {
  const totals = new Map<string, number>()
  for (const item of items) {
    const code = currencyOf(item.currency)
    // Summed in cents so that decimal amounts do not drift.
    totals.set(code, (totals.get(code) ?? 0) + Math.round(amount(item) * 100))
  }
  return [...totals]
    .sort(([a], [b]) => compareCurrencies(a, b))
    .map(([code, cents]) => [code, cents / 100])
}

function compareCurrencies(a: string, b: string): number {
  return Number(b === 'VND') - Number(a === 'VND') || a.localeCompare(b)
}

/** Server `byCurrency` map as rows, VND first. An empty map gives one zero VND row. */
export function currencyRows<T>(
  byCurrency: Partial<Record<string, T>> | undefined,
  amount: (totals: T) => number,
): [string, number][] {
  const rows = Object.entries(byCurrency ?? {})
    .map(([code, totals]): [string, number] => [code, amount(totals as T)])
    .sort(([a], [b]) => compareCurrencies(a, b))
  return rows.length ? rows : [['VND', 0]]
}

export function formatTotals(totals: [string, number][]): string {
  if (totals.length === 0) return formatMoney(0)
  return totals.map(([code, amount]) => formatMoney(amount, code)).join(' · ')
}

const INTEGER_GROUPING = NUMBER_FORMATS[0]

/** Optional `.` thousands groups (or none), then an optional `,` with up to 2 decimals. */
const MONEY_TEXT = /^(\d*|\d{1,3}(\.\d{3})+)(,\d{0,2})?$/

/** True when the edit only typed or deleted text, so misplaced dots are our own earlier grouping. */
function isPlainEdit(previous: string, next: string): boolean {
  if (!previous || !MONEY_TEXT.test(previous)) return false
  const max = Math.min(previous.length, next.length)
  let start = 0
  while (start < max && previous[start] === next[start]) start++
  let end = 0
  while (end < max - start && previous.at(-1 - end) === next.at(-1 - end)) end++
  const removed = previous.slice(start, previous.length - end)
  const inserted = next.slice(start, next.length - end)
  return (!removed || !inserted) && /^[\d,]*$/.test(inserted)
}

/**
 * Formats a money input while typing: `.` groups thousands and `,` starts up to 2 decimals.
 * A freshly typed trailing `.` is read as the decimal separator.
 *
 * Text that is not such an amount (`-1`, `100.5`) is returned unchanged so that the field can
 * report it (`parseMoneyInput` gives NaN); it is never turned into another amount (BUG-090).
 * Pass `previous`, the text before this edit, when the input is controlled.
 */
export function formatMoneyInput(raw: string, previous = ''): string {
  const text = raw.trim()
  const normalized = text.replace(/\.$/, ',')
  const plainEdit = isPlainEdit(previous, text) || (!!previous && text === `${previous}.`)
  if (!plainEdit && !MONEY_TEXT.test(normalized)) return text
  const [integer, ...rest] = normalized.replace(/\./g, '').split(',')
  // A keystroke that would add a second comma or a third decimal is ignored.
  if (rest.length > 1 || (rest[0]?.length ?? 0) > 2) return previous
  const grouped = integer ? INTEGER_GROUPING.format(Number(integer)) : ''
  if (rest.length === 0) return grouped
  return `${grouped || '0'},${rest[0]}`
}

/** `undefined` for an empty input, NaN for text that is not an amount. */
export function parseMoneyInput(value: string): number | undefined {
  if (!value) return undefined
  if (!MONEY_TEXT.test(value)) return NaN
  return Number(value.replace(/\./g, '').replace(',', '.'))
}

/** The input text for a stored amount, e.g. `2000.5` → `2.000,5`. */
export function amountToInput(amount: number | null | undefined): string {
  return amount == null ? '' : formatMoneyInput(String(amount).replace('.', ','))
}

export function hasInvalidDecimals(amount: number | undefined, currency?: string | null): boolean {
  return currencyOf(currency) === 'VND' && amount !== undefined && !Number.isInteger(amount)
}
