import { useState, type CSSProperties } from 'react'
import { amountToInput, formatMoneyInput, parseMoneyInput } from '../data/money'

/** Controlled-by-amount input that keeps the typed text, so decimals can be entered. */
export function MoneyInput({
  id,
  currency,
  value,
  onChange,
  label,
  style,
  invalidText,
}: {
  id?: string
  currency: string
  value: number | null | undefined
  onChange: (amount: number | null) => void
  label: string
  style?: CSSProperties
  /** Shown while the text is not an amount; `onChange` then gets NaN. */
  invalidText: string
}) {
  const [text, setText] = useState(() => amountToInput(value))
  const invalid = Number.isNaN(parseMoneyInput(text, currency))
  return (
    <div className="flex-1">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        aria-label={label}
        value={text}
        onChange={(e) => {
          const next = formatMoneyInput(e.target.value, currency, text)
          setText(next)
          onChange(parseMoneyInput(next, currency) ?? null)
        }}
        style={style}
        aria-invalid={invalid}
      />
      {invalid && (
        <div role="alert" className="mt-1 text-[12.5px] text-red-600">
          {invalidText}
        </div>
      )}
    </div>
  )
}
