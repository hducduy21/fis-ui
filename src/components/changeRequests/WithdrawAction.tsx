import { useState } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import { canWithdraw } from '../../data/changeRequestActions'
import { ActionDialog, dangerButton, secondaryButton } from './ActionDialog'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

/** Owner: cancel the CR before the appendix is fully signed (US-25). */
export function WithdrawAction(props: CrActionProps) {
  const { cr, t, reloading } = props
  const { busy, run } = useCrAction(props)
  const [confirming, setConfirming] = useState(false)

  if (!canWithdraw(cr)) return null

  return (
    <div>
      <button
        type="button"
        className={secondaryButton}
        disabled={busy || reloading}
        onClick={() => setConfirming(true)}
      >
        {t('cr.actions.withdraw')}
      </button>
      {confirming && (
        <ActionDialog
          title={t('cr.actions.withdrawTitle')}
          onDismiss={() => {
            if (!busy) setConfirming(false)
          }}
        >
          <p className="m-0 text-[13px] text-(--app-ink2)">{t('cr.actions.withdrawBody')}</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={() => setConfirming(false)}
            >
              {t('cr.actions.dismiss')}
            </button>
            <button
              type="button"
              className={dangerButton}
              disabled={busy}
              onClick={async () => {
                await run(() => changeRequestsApi.withdraw(cr.id))
                setConfirming(false)
              }}
            >
              {busy ? t('cr.actions.working') : t('cr.actions.withdrawConfirm')}
            </button>
          </div>
        </ActionDialog>
      )}
    </div>
  )
}
