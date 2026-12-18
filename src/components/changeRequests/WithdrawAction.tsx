import { useState } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import { canWithdraw } from '../../data/changeRequestActions'
import { Button, Dialog } from '../ui'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

/** Owner: cancel the CR before the appendix is fully signed (US-25, UI v2). */
export function WithdrawAction(props: CrActionProps) {
  const { cr, t, reloading } = props
  const { busy, run } = useCrAction(props)
  const [confirming, setConfirming] = useState(false)

  if (!canWithdraw(cr)) return null

  return (
    <>
      <Button variant="secondary" disabled={busy || reloading} onClick={() => setConfirming(true)}>
        {t('cr.actions.withdraw')}
      </Button>
      <Dialog
        open={confirming}
        onClose={() => {
          if (!busy) setConfirming(false)
        }}
        title={t('cr.actions.withdrawTitle')}
        labelledBy="cr-withdraw-title"
      >
        <h2 id="cr-withdraw-title" className="m-0 text-xl font-bold tracking-[-0.02em]">
          {t('cr.actions.withdrawTitle')}
        </h2>
        <p className="mt-2 mb-0 text-v2-ink2">{t('cr.actions.withdrawBody')}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
          <Button variant="secondary" disabled={busy} onClick={() => setConfirming(false)}>
            {t('cr.actions.dismiss')}
          </Button>
          <Button
            className="!bg-[#be123c] !text-white"
            disabled={busy}
            onClick={async () => {
              await run(() => changeRequestsApi.withdraw(cr.id))
              setConfirming(false)
            }}
          >
            {busy ? t('cr.actions.working') : t('cr.actions.withdrawConfirm')}
          </Button>
        </div>
      </Dialog>
    </>
  )
}
