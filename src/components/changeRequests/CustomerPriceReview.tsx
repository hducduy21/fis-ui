import { useState } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import type { PriceDecision } from '../../api/types'
import { formatMoney } from '../../data/money'
import { canDecidePrice } from '../../data/projectStep'
import { Button, Card, Dialog } from '../ui'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

/** Owner: confirm the price shown, or ask for a re-estimate (US-26, UI v2). The re-estimate has no reason field (G4). */
export function CustomerPriceReview(props: CrActionProps) {
  const { cr, t, reloading } = props
  const { busy, run } = useCrAction(props)
  const [asking, setAsking] = useState(false)
  const { price, deposit } = cr

  if (!canDecidePrice(cr) || price == null) return null

  // The values rendered below are the ones sent: the server refuses them if they are stale.
  const decide = (status: PriceDecision) =>
    run(() => changeRequestsApi.decidePrice(cr.id, status, price, deposit))
  const disabled = busy || reloading

  return (
    <Card padded>
      <h2 className="m-0 text-xl font-bold tracking-[-0.02em]">{t('cr.actions.reviewTitle')}</h2>
      <p className="mt-1.5 mb-5 text-v2-ink2">{t('cr.actions.reviewBody')}</p>
      <dl className="m-0 mb-6 flex flex-wrap gap-x-14 gap-y-5">
        <div>
          <dt className="text-v2-sm text-v2-ink3">{t('cr.actions.price')}</dt>
          <dd className="v2-num m-0 text-[34px] leading-tight font-bold tracking-[-0.035em]">
            {formatMoney(price, cr.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-v2-sm text-v2-ink3">{t('cr.deposit')}</dt>
          <dd className="v2-num m-0 text-[34px] leading-tight font-bold tracking-[-0.035em]">
            {formatMoney(deposit, cr.currency)}
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2.5">
        <Button disabled={disabled} onClick={() => void decide('CONFIRMED')}>
          {t('cr.actions.confirm')}
        </Button>
        <Button variant="secondary" disabled={disabled} onClick={() => setAsking(true)}>
          {t('cr.actions.reEstimate')}
        </Button>
      </div>
      <Dialog
        open={asking}
        onClose={() => {
          if (!busy) setAsking(false)
        }}
        title={t('changeRequest.reEstimateTitle')}
        labelledBy="cr-reestimate-title"
      >
        <h2 id="cr-reestimate-title" className="m-0 text-xl font-bold tracking-[-0.02em]">
          {t('changeRequest.reEstimateTitle')}
        </h2>
        <p className="mt-2 mb-0 text-v2-ink2">{t('changeRequest.reEstimateBody')}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
          <Button variant="secondary" disabled={busy} onClick={() => setAsking(false)}>
            {t('cr.form.cancel')}
          </Button>
          <Button
            disabled={disabled}
            onClick={async () => {
              await decide('RE_ESTIMATE')
              setAsking(false)
            }}
          >
            {busy ? t('cr.actions.working') : t('changeRequest.reEstimateSend')}
          </Button>
        </div>
      </Dialog>
    </Card>
  )
}
