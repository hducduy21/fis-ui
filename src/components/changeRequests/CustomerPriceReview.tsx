import { changeRequestsApi } from '../../api/changeRequests'
import type { PriceDecision } from '../../api/types'
import { formatMoney } from '../../data/money'
import { canDecidePrice } from '../../data/projectStep'
import { Card } from '../shared'
import { primaryButton, secondaryButton } from './ActionDialog'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

/** Owner: confirm the price shown, or ask for a re-estimate (US-26). */
export function CustomerPriceReview(props: CrActionProps) {
  const { cr, t, reloading } = props
  const { busy, run } = useCrAction(props)
  const { price, deposit } = cr

  if (!canDecidePrice(cr) || price == null) return null

  // The values rendered below are the ones sent: the server refuses them if they are stale.
  const decide = (status: PriceDecision) =>
    void run(() => changeRequestsApi.decidePrice(cr.id, status, price, deposit))
  const disabled = busy || reloading

  return (
    <Card pad={20}>
      <h2 className="mt-0 mb-2 text-sm font-semibold text-(--app-ink)">
        {t('cr.actions.reviewTitle')}
      </h2>
      <p className="mt-0 mb-3 text-[13px] text-(--app-ink2)">{t('cr.actions.reviewBody')}</p>
      <dl className="mt-0 mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13.5px] tabular-nums">
        <dt className="text-(--app-ink2)">{t('cr.actions.price')}</dt>
        <dd className="m-0 text-right text-lg font-bold text-(--app-ink)">
          {formatMoney(price, cr.currency)}
        </dd>
        <dt className="text-(--app-ink2)">{t('cr.deposit')}</dt>
        <dd className="m-0 text-right text-(--app-ink)">{formatMoney(deposit, cr.currency)}</dd>
      </dl>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={primaryButton}
          disabled={disabled}
          onClick={() => decide('CONFIRMED')}
        >
          {t('cr.actions.confirm')}
        </button>
        <button
          type="button"
          className={secondaryButton}
          disabled={disabled}
          onClick={() => decide('RE_ESTIMATE')}
        >
          {t('cr.actions.reEstimate')}
        </button>
      </div>
    </Card>
  )
}
