import type { JSX } from 'react'
import type { NotificationKind, NotificationResponse } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { notificationText } from '../../data/notificationContent'
import { relativeTime } from '../../data/utils'
import { Ico } from '../shared'

const ICON_BY_KIND: Record<NotificationKind, JSX.Element> = {
  BUILD: <Ico.doc />,
  PAYMENT: <Ico.card />,
  UPLOAD: <Ico.upload />,
  GENERAL: <Ico.spark />,
}

const COLOR_BY_KIND: Record<NotificationKind, string> = {
  BUILD: 'var(--blue-600)',
  PAYMENT: 'var(--accent-amber)',
  UPLOAD: 'var(--accent-violet)',
  GENERAL: 'var(--stage-handover)',
}

const CHIP =
  'inline-flex max-w-full items-center gap-1.5 rounded-md border border-(--app-border) px-2 py-0.5 text-[11.5px] text-(--app-ink2)'

export function NotificationRow({
  t,
  notification: n,
  onOpen,
  showCustomer = false,
}: {
  t: TFn
  notification: NotificationResponse
  /** Absent when a click would do nothing (already read, nowhere to go). */
  onOpen?: () => void
  /** Admin list: also show the customer name and project code. */
  showCustomer?: boolean
}) {
  const unread = !n.read
  const { title, body } = notificationText(n, t)
  const customer = showCustomer ? n.customerName : null
  const project = [showCustomer ? n.projectCode : null, n.projectName].filter(Boolean).join(' · ')
  const color = COLOR_BY_KIND[n.kind] ?? 'var(--app-ink3)'
  const className = `flex w-full items-start gap-3.5 rounded-xl border px-4 py-4 text-left font-[inherit] ${
    unread
      ? 'border-(--blue-600)/25 bg-[color-mix(in_oklab,var(--blue-600)_8%,var(--app-surface))]'
      : 'border-(--app-border) bg-(--app-surface)'
  }`

  const content = (
    <>
      <span
        aria-hidden="true"
        className="flex size-[38px] shrink-0 items-center justify-center rounded-full text-[17px]"
        style={{ color, background: `color-mix(in oklab, ${color} 12%, transparent)` }}
      >
        {ICON_BY_KIND[n.kind] ?? <Ico.bell />}
      </span>
      <span className="block min-w-0 flex-1 wrap-anywhere">
        <span className="mb-0.5 flex flex-wrap items-start justify-between gap-x-2">
          <span
            className={`min-w-0 text-[13.5px] leading-snug text-(--app-ink) ${unread ? 'font-bold' : 'font-medium'}`}
          >
            {title}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[11.5px] text-(--app-ink2)">
            {relativeTime(n.createdAt, t)}
            {unread && (
              <>
                <span aria-hidden="true" className="size-[7px] rounded-full bg-(--blue-600)" />
                <span className="sr-only">{t('notif.f_unread')}</span>
              </>
            )}
          </span>
        </span>
        <span className="block text-[13px] leading-normal text-(--app-ink2)">{body}</span>
        {(project || customer) && (
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {customer && (
              <span className={CHIP}>
                <Ico.user style={{ fontSize: 11, flexShrink: 0 }} />
                <span className="min-w-0">{customer}</span>
              </span>
            )}
            {project && (
              <span className={CHIP}>
                <Ico.folder style={{ fontSize: 11, flexShrink: 0 }} />
                <span className="min-w-0">{project}</span>
              </span>
            )}
          </span>
        )}
      </span>
    </>
  )

  if (!onOpen) return <div className={className}>{content}</div>
  return (
    <button type="button" onClick={onOpen} className={`${className} cursor-pointer`}>
      {content}
    </button>
  )
}
