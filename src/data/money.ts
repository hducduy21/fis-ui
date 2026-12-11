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
    new Intl.NumberFormat('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits }),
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

/**
 * Formats a money input while typing: `.` groups thousands and `,` starts up to 2 decimals.
 * A freshly typed trailing `.` is read as the decimal separator.
 */
export function formatMoneyInput(raw: string): string {
  const [integer, ...rest] = raw.replace(/\.$/, ',').replace(/[^\d,]/g, '').split(',')
  const grouped = integer ? INTEGER_GROUPING.format(Number(integer)) : ''
  if (rest.length === 0) return grouped
  return `${grouped || '0'},${rest.join('').slice(0, 2)}`
}

export function parseMoneyInput(value: string): number | undefined {
  const plain = value.replace(/\./g, '').replace(',', '.')
  return plain ? Number(plain) : undefined
}

/** The input text for a stored amount, e.g. `2000.5` → `2.000,5`. */
export function amountToInput(amount: number | null | undefined): string {
  return amount == null ? '' : formatMoneyInput(String(amount).replace('.', ','))
}

export function hasInvalidDecimals(amount: number | undefined, currency?: string | null): boolean {
  return currencyOf(currency) === 'VND' && amount !== undefined && !Number.isInteger(amount)
}
