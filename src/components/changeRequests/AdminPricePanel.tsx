import { useId, useState } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import { crPriceError } from '../../data/changeRequestActions'
import { amountToInput, currencyOf, formatMoneyInput, parseMoneyInput } from '../../data/money'
import { canSetPrice, priceStateOf } from '../../data/projectStep'
import { Card } from '../shared'
import { primaryButton } from './ActionDialog'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

const inputClass =
  'box-border w-full rounded-lg border border-(--app-border) bg-(--app-bg) px-3 py-2 text-[13.5px] text-(--app-ink) aria-invalid:border-red-600'

/** Admin: send or re-send price and deposit; read-only once the owner has confirmed (US-26). */
export function AdminPricePanel(props: CrActionProps) {
  const { cr, t, reloading } = props
  const { busy, run } = useCrAction(props)
  // Null until typed, so the stored values show even when they change on a reload.
  const [priceText, setPriceText] = useState<string | null>(null)
  const [depositText, setDepositText] = useState<string | null>(null)
  const id = useId()

  if (priceStateOf(cr) === 'CONFIRMED') {
    return (
      <Card pad={20}>
        <p className="m-0 text-[13px] text-(--app-ink2)">{t('cr.actions.locked')}</p>
      </Card>
    )
  }
  if (!canSetPrice(cr)) return null

  const currency = currencyOf(cr.currency)
  const priceValue = priceText ?? amountToInput(cr.price)
  const depositValue = depositText ?? amountToInput(cr.deposit)
  const price = parseMoneyInput(priceValue, currency)
  const deposit = parseMoneyInput(depositValue, currency) ?? 0
  const error = crPriceError(price, deposit, currency)
  // No complaint before the admin has typed anything.
  const shownError = error && (priceValue !== '' || error === 'INVALID_AMOUNT') ? error : null
  const blocked = busy || reloading || error != null

  const field = (
    suffix: string,
    label: string,
    value: string,
    onChange: (value: string) => void,
    invalid: boolean,
  ) => (
    <div>
      <label
        htmlFor={`${id}-${suffix}`}
        className="mb-1 block text-[12px] font-semibold text-(--app-ink2)"
      >
        {label}
      </label>
      <input
        id={`${id}-${suffix}`}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(formatMoneyInput(e.target.value, currency, value))}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={inputClass}
      />
    </div>
  )

  return (
    <Card pad={20}>
      <h2 className="mt-0 mb-3 text-sm font-semibold text-(--app-ink)">
        {t('cr.actions.priceTitle')}
      </h2>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault()
          if (blocked) return
          if (await run(() => changeRequestsApi.setPrice(cr.id, price!, deposit))) {
            setPriceText(null)
            setDepositText(null)
          }
        }}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {field(
            'price',
            `${t('cr.actions.price')} (${currency}) *`,
            priceValue,
            setPriceText,
            shownError === 'INVALID_AMOUNT'
              ? Number.isNaN(price)
              : shownError != null && shownError !== 'INVALID_DEPOSIT',
          )}
          {field(
            'deposit',
            `${t('cr.deposit')} (${currency})`,
            depositValue,
            setDepositText,
            shownError === 'INVALID_DEPOSIT' ||
              (shownError === 'INVALID_AMOUNT' && Number.isNaN(deposit)),
          )}
        </div>
        {shownError && (
          <div id={`${id}-error`} role="alert" className="text-[12.5px] text-red-600">
            {t(`cr.actions.errors.${shownError}`)}
          </div>
        )}
        <button type="submit" disabled={blocked} className={`${primaryButton} self-start`}>
          {busy
            ? t('cr.actions.working')
            : t(cr.price == null ? 'cr.actions.send' : 'cr.actions.resend')}
        </button>
      </form>
    </Card>
  )
}
