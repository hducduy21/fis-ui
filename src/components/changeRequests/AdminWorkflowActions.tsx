import { useId, useState } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import { textLength } from '../../data/changeRequest'
import { canReject, canStartAnalysis, CR_REASON_MAX } from '../../data/changeRequestActions'
import { ActionDialog, dangerButton, primaryButton, secondaryButton } from './ActionDialog'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

/** Admin: start the analysis, or reject before the first price (US-25). */
export function AdminWorkflowActions(props: CrActionProps) {
  const { cr, t, reloading } = props
  const { busy, run } = useCrAction(props)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)
  const id = useId()

  const start = canStartAnalysis(cr)
  const reject = canReject(cr)
  if (!start && !reject) return null

  const length = textLength(reason)
  const reasonError =
    length === 0
      ? t('cr.actions.reasonRequired')
      : length > CR_REASON_MAX
        ? t('cr.actions.reasonTooLong')
        : null
  const shownError = touched || length > CR_REASON_MAX ? reasonError : null
  const disabled = busy || reloading

  return (
    <div className="flex flex-wrap gap-2">
      {start && (
        <button
          type="button"
          className={primaryButton}
          disabled={disabled}
          onClick={() => void run(() => changeRequestsApi.startAnalysis(cr.id))}
        >
          {busy && !rejecting ? t('cr.actions.working') : t('cr.actions.startAnalysis')}
        </button>
      )}
      {reject && (
        <button
          type="button"
          className={secondaryButton}
          disabled={disabled}
          onClick={() => {
            setTouched(false)
            setRejecting(true)
          }}
        >
          {t('cr.actions.reject')}
        </button>
      )}
      {rejecting && (
        <ActionDialog
          title={t('cr.actions.rejectTitle')}
          onDismiss={() => {
            if (!busy) setRejecting(false)
          }}
        >
          <form
            noValidate
            className="flex flex-col gap-3"
            onSubmit={async (e) => {
              e.preventDefault()
              setTouched(true)
              if (reasonError || busy) return
              // A failure is shown on the page; the typed reason is kept for another try.
              await run(() => changeRequestsApi.reject(cr.id, reason.trim()))
              setRejecting(false)
            }}
          >
            <p className="m-0 text-[13px] text-(--app-ink2)">{t('cr.actions.rejectBody')}</p>
            <div>
              <label
                htmlFor={id}
                className="mb-1 block text-[12px] font-semibold text-(--app-ink2)"
              >
                {t('cr.actions.reason')} *
              </label>
              <textarea
                id={id}
                rows={4}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                aria-invalid={shownError != null}
                aria-describedby={`${id}-count${shownError ? ` ${id}-error` : ''}`}
                className="box-border w-full rounded-lg border border-(--app-border) bg-(--app-bg) px-3 py-2 text-[13.5px] text-(--app-ink) aria-invalid:border-red-600"
              />
              <div id={`${id}-count`} className="text-right text-[11.5px] text-(--app-ink3)">
                {length}/{CR_REASON_MAX}
              </div>
              {shownError && (
                <div id={`${id}-error`} role="alert" className="text-[12.5px] text-red-600">
                  {shownError}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={secondaryButton}
                disabled={busy}
                onClick={() => setRejecting(false)}
              >
                {t('cr.actions.dismiss')}
              </button>
              <button type="submit" className={dangerButton} disabled={busy}>
                {busy ? t('cr.actions.working') : t('cr.actions.rejectConfirm')}
              </button>
            </div>
          </form>
        </ActionDialog>
      )}
    </div>
  )
}
