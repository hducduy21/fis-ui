import { useId, useState } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import { textLength } from '../../data/changeRequest'
import {
  canCancelCr,
  canCompleteCr,
  canMoveToHandover,
  CR_REASON_MAX,
  crBalance,
} from '../../data/changeRequestActions'
import { formatMoney } from '../../data/money'
import { ActionDialog, dangerButton, primaryButton, secondaryButton } from './ActionDialog'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

type Move = 'advance' | 'complete' | 'cancel'

/** Admin: move a signed CR to handover, complete it (balance invoice) or cancel it (US-65). */
export function CrLifecycleActions(props: CrActionProps) {
  const { cr, t, reloading } = props
  const { busy, run } = useCrAction(props)
  const [open, setOpen] = useState<Move | null>(null)
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)
  const id = useId()

  const advance = canMoveToHandover(cr)
  const complete = canCompleteCr(cr)
  const cancel = canCancelCr(cr)
  if (!advance && !complete && !cancel) return null

  const length = textLength(reason)
  const reasonError =
    length === 0
      ? t('cr.actions.reasonRequired')
      : length > CR_REASON_MAX
        ? t('cr.actions.reasonTooLong')
        : null
  const shownError = touched || length > CR_REASON_MAX ? reasonError : null
  const disabled = busy || reloading
  const balance = crBalance(cr)
  const dismiss = () => {
    if (!busy) setOpen(null)
  }
  const show = (move: Move) => {
    setTouched(false)
    setOpen(move)
  }

  // A failure is shown on the page; the typed reason is kept for another try.
  async function perform(move: Move) {
    if (move === 'cancel') await run(() => changeRequestsApi.cancel(cr.id, reason.trim()))
    else await run(() => changeRequestsApi[move](cr.id))
    setOpen(null)
  }

  return (
    <div className="flex flex-wrap gap-2">
      {advance && (
        <button
          type="button"
          className={primaryButton}
          disabled={disabled}
          onClick={() => show('advance')}
        >
          {t('cr.lifecycle.advance')}
        </button>
      )}
      {complete && (
        <button
          type="button"
          className={primaryButton}
          disabled={disabled}
          onClick={() => show('complete')}
        >
          {t('cr.lifecycle.complete')}
        </button>
      )}
      {cancel && (
        <button
          type="button"
          className={secondaryButton}
          disabled={disabled}
          onClick={() => show('cancel')}
        >
          {t('cr.lifecycle.cancel')}
        </button>
      )}

      {(open === 'advance' || open === 'complete') && (
        <ActionDialog title={t(`cr.lifecycle.${open}Title`, { code: cr.code })} onDismiss={dismiss}>
          <p className="m-0 text-left text-[13.5px] text-(--app-ink2)">
            {open === 'advance'
              ? t('cr.lifecycle.advanceBody')
              : balance > 0
                ? t('cr.lifecycle.completeBody', { amount: formatMoney(balance, cr.currency) })
                : t('cr.lifecycle.completeNoInvoice')}
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className={secondaryButton} disabled={busy} onClick={dismiss}>
              {t('cr.lifecycle.dismiss')}
            </button>
            <button
              type="button"
              className={primaryButton}
              disabled={disabled}
              onClick={() => void perform(open)}
            >
              {busy ? t('cr.actions.working') : t(`cr.lifecycle.${open}`)}
            </button>
          </div>
        </ActionDialog>
      )}

      {open === 'cancel' && (
        <ActionDialog title={t('cr.lifecycle.cancelTitle', { code: cr.code })} onDismiss={dismiss}>
          <form
            noValidate
            className="flex flex-col gap-3 text-left"
            onSubmit={(e) => {
              e.preventDefault()
              setTouched(true)
              if (!reasonError && !disabled) void perform('cancel')
            }}
          >
            <p className="m-0 text-[13px] text-(--app-ink2)">{t('cr.lifecycle.cancelBody')}</p>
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
              <button type="button" className={secondaryButton} disabled={busy} onClick={dismiss}>
                {t('cr.lifecycle.keep')}
              </button>
              <button type="submit" className={dangerButton} disabled={disabled}>
                {busy ? t('cr.actions.working') : t('cr.lifecycle.cancel')}
              </button>
            </div>
          </form>
        </ActionDialog>
      )}
    </div>
  )
}
