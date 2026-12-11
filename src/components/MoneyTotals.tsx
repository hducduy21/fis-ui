import { formatMoney } from '../data/money'

/** One line per currency; amounts of different currencies are never combined. */
export function MoneyTotals({ rows }: { rows: [string, number][] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0 tabular-nums">
      {rows.map(([code, amount]) => (
        <li key={code} className="break-words">
          {formatMoney(amount, code)}
        </li>
      ))}
    </ul>
  )
}
