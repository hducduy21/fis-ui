import { useId, useState } from 'react'
import { parseDevelopmentDays } from '../data/contractLock'
import type { TFn } from '../data/i18n'
import { formatMoneyInput, hasInvalidDecimals, parseMoneyInput } from '../data/money'

type Props = {
  currency: string
  /** Stored values; the days are prefilled for a re-estimate. */
  price: number | null | undefined
  developmentDays: number | null | undefined
  busy: boolean
  onSubmit: (price: number, developmentDays: number, reset: () => void) => void
  t: TFn
}

const inputClass =
  'box-border w-full rounded-lg border border-(--app-border) bg-(--app-bg) px-3 py-2 text-[13.5px] text-(--app-ink) aria-invalid:border-red-600'

/** Admin set / re-send of the price together with the development time. */
export function PriceForm({ currency, price, developmentDays, busy, onSubmit, t }: Props) {
  const id = useId()
  const [priceText, setPriceText] = useState('')
  // Null until typed, so the stored value shows even when it arrives after a refetch.
  const [daysText, setDaysText] = useState<string | null>(null)

  const days = daysText ?? String(developmentDays ?? '')
  const parsedPrice = parseMoneyInput(priceText)
  const parsedDays = parseDevelopmentDays(days)
  const priceUnreadable = Number.isNaN(parsedPrice)
  const priceHasDecimals = !priceUnreadable && hasInvalidDecimals(parsedPrice, currency)
  const priceError = priceUnreadable
    ? 'money.errorInvalidAmount'
    : priceHasDecimals
      ? 'money.errorPriceDecimals'
      : null
  const daysInvalid = days !== '' && parsedDays == null
  const blocked = busy || !parsedPrice || priceHasDecimals || parsedDays == null

  function reset() {
    setPriceText('')
    setDaysText(null)
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (!blocked) onSubmit(parsedPrice!, parsedDays!, reset)
      }}
    >
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          inputMode="decimal"
          value={priceText}
          onChange={(e) => setPriceText(formatMoneyInput(e.target.value, priceText))}
          aria-label={t('admin.projects.setPriceTitle')}
          aria-invalid={priceError != null}
          placeholder={
            currency === 'VND' ? t('admin.projects.setPricePlaceholder') : t('money.usdPlaceholder')
          }
          className={inputClass}
        />
        <span className="text-[12.5px] font-semibold text-(--app-ink2)">{currency}</span>
      </div>
      {priceError && (
        <div role="alert" className="text-[12.5px] text-red-600">
          {t(priceError)}
        </div>
      )}
      <div>
        <label htmlFor={id} className="mb-1 block text-[12px] font-semibold text-(--app-ink2)">
          {t('contractLock.daysInput')} *
        </label>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          required
          value={days}
          onChange={(e) => setDaysText(e.target.value)}
          aria-invalid={daysInvalid}
          aria-describedby={daysInvalid ? `${id}-error` : undefined}
          className={inputClass}
        />
        {daysInvalid && (
          <div id={`${id}-error`} role="alert" className="mt-1 text-[12.5px] text-red-600">
            {t('contractLock.errorDays')}
          </div>
        )}
      </div>
      <button
        type="submit"
        disabled={blocked}
        className="cursor-pointer self-start rounded-[7px] border-0 bg-(--blue-600) px-3 py-1.5 text-[12.5px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {price != null ? t('admin.projectDetail.updatePrice') : t('admin.projects.setPrice')}
      </button>
    </form>
  )
}
