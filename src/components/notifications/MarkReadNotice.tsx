import { useEffect, useState } from 'react'
import type { TFn } from '../../data/i18n'
import { MARK_READ_FAILED_EVENT } from './markReadFailure'

export const MARK_READ_NOTICE_MS = 8000

/** Shell-level message for a mark-read that failed after the user left the list (TC-US48-024). */
export function MarkReadNotice({ t }: { t: TFn }) {
  // A counter, so that another failure restarts the timer.
  const [failure, setFailure] = useState(0)

  useEffect(() => {
    const show = () => setFailure((n) => n + 1)
    window.addEventListener(MARK_READ_FAILED_EVENT, show)
    return () => window.removeEventListener(MARK_READ_FAILED_EVENT, show)
  }, [])

  useEffect(() => {
    if (!failure) return
    const id = window.setTimeout(() => setFailure(0), MARK_READ_NOTICE_MS)
    return () => window.clearTimeout(id)
  }, [failure])

  if (!failure) return null
  return (
    <div
      role="alert"
      className="fixed inset-x-4 top-20 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-(--accent-rose) bg-(--app-surface) px-4 py-3 text-[13px] text-(--accent-rose) shadow-lg"
    >
      <span>{t('notif.markReadError')}</span>
      <button
        type="button"
        onClick={() => setFailure(0)}
        aria-label={t('notif.dismiss')}
        className="shrink-0 cursor-pointer border-none bg-transparent p-1 font-[inherit] text-base text-(--app-ink2)"
      >
        ×
      </button>
    </div>
  )
}
