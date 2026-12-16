import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { NotificationResponse } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { notificationTarget } from '../../data/notificationTarget'
import { useNotificationList } from '../../hooks/useNotificationList'
import { LoadError } from '../LoadError'
import { Card, Ico } from '../shared'
import { reportMarkReadFailure } from './markReadFailure'
import { NotificationRow } from './NotificationRow'

type Filter = 'all' | 'unread'

/** Notification list with All / Unread tabs and mark read, shared by the customer and admin pages. */
export function NotificationCenter({
  t,
  area,
  onChange,
}: {
  t: TFn
  area: 'app' | 'admin'
  /** Called after a successful mark-read, to refresh the badge. */
  onChange?: () => void
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const navigate = useNavigate()
  const { items, loading, failed, refetch, markError, markRead, markAllRead } =
    useNotificationList(onChange)

  if (loading) {
    return (
      <div role="status" className="rsp-page-notif text-center text-(--app-ink2)">
        {t('common.loading')}
      </div>
    )
  }
  if (failed) {
    return (
      <div className="rsp-page-notif">
        <LoadError t={t} message={t('notif.loadError')} onRetry={refetch} />
      </div>
    )
  }

  const unreadCount = items.filter((n) => !n.read).length
  const shown = filter === 'unread' ? items.filter((n) => !n.read) : items
  const emptyKey = filter === 'unread' ? 'emptyUnread' : 'empty'
  const tabs: { key: Filter; label: string }[] = [
    { key: 'all', label: t('notif.f_all') },
    {
      key: 'unread',
      label: unreadCount > 0 ? t('notif.unreadCount', { n: unreadCount }) : t('notif.f_unread'),
    },
  ]

  function open(n: NotificationResponse) {
    const to = notificationTarget(n, area)
    if (!n.read) void markRead(n.id, to ? reportMarkReadFailure : undefined)
    if (to) navigate(to)
  }

  return (
    <div className="rsp-page-notif">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label={t('notif.filterLabel')}
          className="flex gap-1 rounded-[10px] bg-(--app-border) p-1"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-pressed={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`cursor-pointer rounded-[7px] border-none px-3.5 py-1.5 font-[inherit] text-[13px] ${
                filter === tab.key
                  ? 'bg-(--app-surface) font-semibold text-(--app-ink)'
                  : 'bg-transparent font-medium text-(--app-ink2)'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="cursor-pointer border-none bg-transparent p-0 font-[inherit] text-[13px] font-semibold text-(--blue-500)"
          >
            {t('notif.markAllRead')}
          </button>
        )}
      </div>

      {markError && (
        <div role="alert" className="mb-3 text-[13px] text-(--accent-rose)">
          {t(markError === 'all' ? 'notif.markAllError' : 'notif.markReadError')}
        </div>
      )}

      {shown.length === 0 ? (
        <Card pad={40}>
          <div className="text-center text-(--app-ink2)">
            <Ico.bell style={{ fontSize: 28, display: 'block', margin: '0 auto 12px' }} />
            <div className="text-sm font-semibold">{t(`notif.${emptyKey}Title`)}</div>
            <div className="mt-1 text-[13px]">
              {t(`notif.${emptyKey}Msg${area === 'admin' && emptyKey === 'empty' ? 'Admin' : ''}`)}
            </div>
          </div>
        </Card>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          {shown.map((n) => (
            <li key={n.id}>
              <NotificationRow
                t={t}
                notification={n}
                showCustomer={area === 'admin'}
                onOpen={!n.read || notificationTarget(n, area) !== null ? () => open(n) : undefined}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
