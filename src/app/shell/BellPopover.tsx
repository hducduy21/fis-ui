import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Popover } from '../../components/ui'
import { Ico } from '../../components/shared'
import { useNotificationList } from '../../hooks/useNotificationList'
import { notificationText } from '../../data/notificationContent'
import { notificationTarget } from '../../data/notificationTarget'
import { relativeTime } from '../../data/utils'
import { reportMarkReadFailure } from '../../components/notifications/markReadFailure'
import type { TFn } from '../../data/i18n'

const LATEST = 6

function BellList({ t, onClose, onChange }: { t: TFn; onClose: () => void; onChange: () => void }) {
  const navigate = useNavigate()
  const { items, loading, failed, markRead } = useNotificationList(onChange)
  const latest = items.slice(0, LATEST)

  function open(id: string, read: boolean, to: string | null) {
    if (!read) void markRead(id, to ? reportMarkReadFailure : undefined)
    onClose()
    if (to) navigate(to)
  }

  return (
    <div className="flex flex-col">
      <div className="max-h-[360px] overflow-y-auto p-2">
        {loading && <p className="m-0 p-4 text-v2-ink3">{t('shell.bellLoading')}</p>}
        {failed && <p role="alert" className="m-0 p-4 text-v2-red">{t('shell.bellError')}</p>}
        {!loading && !failed && latest.length === 0 && (
          <p className="m-0 p-4 text-v2-ink3">{t('shell.bellEmpty')}</p>
        )}
        <ul className="m-0 list-none p-0">
          {latest.map((n) => {
            const { title, body } = notificationText(n, t)
            const to = notificationTarget(n, 'app')
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => open(n.id, n.read, to)}
                  className="flex min-h-[44px] w-full cursor-pointer items-start gap-2.5 rounded-v2-sm border-0 bg-transparent p-3 text-left font-[inherit] text-v2-ink hover:bg-v2-fill"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-v2-blue-solid'}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[13.5px] ${n.read ? 'font-medium' : 'font-bold'}`}>
                      {title}
                      {!n.read && <span className="sr-only"> ({t('notif.f_unread')})</span>}
                    </span>
                    <span className="block truncate text-[12.5px] text-v2-ink2">{body}</span>
                    <span className="block text-[11.5px] text-v2-ink3">{relativeTime(n.createdAt, t)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <Link
        to="/app/notifications"
        onClick={onClose}
        className="border-t border-v2-line p-3 text-center text-[13px] font-semibold text-v2-blue no-underline"
      >
        {t('common.viewAll')}
      </Link>
    </div>
  )
}

/** Header bell: unread dot + popover with the latest notifications (loaded when opened). */
export function BellPopover({ t, unread, onChange }: { t: TFn; unread: number; onChange: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      label={t('shell.bellPopover')}
      trigger={(aria) => (
        <button
          type="button"
          {...aria}
          aria-haspopup="dialog"
          aria-label={t('nav.notifications')}
          onClick={() => setOpen((o) => !o)}
          className="relative flex size-11 cursor-pointer items-center justify-center rounded-v2-sm border border-v2-line bg-v2-surface text-[17px] text-v2-ink hover:bg-v2-fill"
        >
          <Ico.bell />
          {unread > 0 && (
            <span
              data-testid="bell-dot"
              className="absolute top-2.5 right-2.5 size-2 rounded-full bg-v2-red ring-2 ring-(--v2-surface)"
            />
          )}
        </button>
      )}
    >
      <BellList t={t} onClose={() => setOpen(false)} onChange={onChange} />
    </Popover>
  )
}
