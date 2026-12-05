import { useState, type CSSProperties } from 'react'
import { amountToInput, formatMoneyInput, parseMoneyInput } from '../data/money'

/** Controlled-by-amount input that keeps the typed text, so decimals can be entered. */
export function MoneyInput({
  value,
  onChange,
  label,
  style,
}: {
  value: number | null | undefined
  onChange: (amount: number | null) => void
  label: string
  style?: CSSProperties
}) {
  const [text, setText] = useState(() => amountToInput(value))
  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={label}
      value={text}
      onChange={(e) => {
        const next = formatMoneyInput(e.target.value)
        setText(next)
        onChange(parseMoneyInput(next) ?? null)
      }}
      style={style}
    />
  )
}
