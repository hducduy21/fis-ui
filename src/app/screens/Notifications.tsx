import { useState, type JSX } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Ico } from '../../components/shared'
import { useAsync } from '../../hooks/useAsync'
import { notificationsApi } from '../../api/notifications'
import { relativeTime } from '../../data/utils'
import type { NotificationKind, NotificationResponse } from '../../api/types'
import type { TFn } from '../../data/i18n'

type Filter = 'all' | 'unread' | 'build' | 'payment'

const ICO_BY_KIND: Record<NotificationKind, JSX.Element> = {
  BUILD: <Ico.doc />,
  PAYMENT: <Ico.card />,
  UPLOAD: <Ico.upload />,
  GENERAL: <Ico.spark />,
}

const COLOR_BY_KIND: Record<NotificationKind, string> = {
  BUILD: 'var(--blue-600)',
  PAYMENT: '#F59E0B',
  UPLOAD: '#7C3AED',
  GENERAL: '#10B981',
}

export function ScreenNotifications({ t, onMarkRead }: { t: TFn; onMarkRead?: () => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const { data: notifications, loading, refetch } = useAsync(notificationsApi.list)

  const [markReadFailed, setMarkReadFailed] = useState(false)
  const navigate = useNavigate()

  const notifs = notifications ?? []
  const unreadCount = notifs.filter((n) => !n.read).length

  const shown = notifs.filter((n) => {
    if (filter === 'unread') return !n.read
    if (filter === 'build') return n.kind === 'BUILD'
    if (filter === 'payment') return n.kind === 'PAYMENT'
    return true
  })

  async function markRead(id: string) {
    setMarkReadFailed(false)
    try {
      await notificationsApi.markRead(id)
    } catch {
      setMarkReadFailed(true)
      return
    }
    refetch()
    onMarkRead?.()
  }

  function open(n: NotificationResponse) {
    if (!n.read) void markRead(n.id)
    if (n.projectId) navigate(`/app/projects/${n.projectId}`)
  }

  async function markAllRead() {
    await notificationsApi.markAllRead()
    refetch()
    onMarkRead?.()
  }

  const filters: { k: Filter; l: string }[] = [
    { k: 'all', l: t('notif.f_all') },
    { k: 'unread', l: unreadCount > 0 ? t('notif.unreadCount', { n: unreadCount }) : t('notif.f_unread') },
    { k: 'build', l: t('notif.f_build') },
    { k: 'payment', l: t('notif.f_payment') },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, color: 'var(--app-ink3)' }}>
        {t('common.loading')}
      </div>
    )
  }

  return (
    <div className="rsp-page-notif">
      {/* Header actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 4, padding: 4, background: 'var(--ink-100)', borderRadius: 10, flexWrap: 'wrap' }}>
          {filters.map((f) => (
            <button key={f.k} onClick={() => setFilter(f.k)} style={{
              padding: '6px 14px', borderRadius: 7, border: 'none',
              background: filter === f.k ? 'var(--app-surface)' : 'transparent',
              fontFamily: 'inherit', fontSize: 13, fontWeight: filter === f.k ? 600 : 500,
              color: filter === f.k ? 'var(--app-ink)' : 'var(--app-ink2)',
              cursor: 'pointer', boxShadow: filter === f.k ? '0 1px 2px rgba(11,17,47,.06)' : 'none',
            }}>{f.l}</button>
          ))}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--blue-600)', fontWeight: 600, padding: 0 }}>
            {t('notif.markAllRead')}
          </button>
        )}
      </div>

      {markReadFailed && (
        <div role="alert" className="mb-3 text-[13px] text-(--app-ink2)">
          {t('notif.markReadError')}
        </div>
      )}

      {/* List */}
      {shown.length === 0 ? (
        <Card pad={40}>
          <div style={{ textAlign: 'center', color: 'var(--app-ink3)' }}>
            <Ico.bell style={{ fontSize: 28, display: 'block', margin: '0 auto 12px' }} />
            <div style={{ fontSize: 14, fontWeight: 600 }}>{t('notif.allCaughtUp')}</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>{t('notif.emptyMsg')}</div>
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {shown.map((n) => {
            const isUnread = !n.read
            const color = COLOR_BY_KIND[n.kind] ?? 'var(--app-ink3)'
            const icon = ICO_BY_KIND[n.kind] ?? <Ico.bell />

            const clickable = isUnread || !!n.projectId

            return (
              <div
                key={n.id}
                role={clickable ? 'button' : undefined}
                tabIndex={clickable ? 0 : undefined}
                onClick={clickable ? () => open(n) : undefined}
                onKeyDown={
                  clickable
                    ? (e) => {
                        if (e.key !== 'Enter' && e.key !== ' ') return
                        e.preventDefault()
                        open(n)
                      }
                    : undefined
                }
                style={{
                display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px',
                background: isUnread ? 'var(--blue-50)' : 'var(--app-surface)',
                borderRadius: 12, cursor: clickable ? 'pointer' : 'default',
                border: `1px solid ${isUnread ? 'rgba(11,95,255,.12)' : 'var(--app-border)'}`,
              }}>
                <div style={{ width: 38, height: 38, borderRadius: 19, background: `${color}18`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}>{icon}</div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--app-ink)', lineHeight: 1.4 }}>{n.title}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <span style={{ fontSize: 11.5, color: 'var(--app-ink3)', whiteSpace: 'nowrap' }}>{relativeTime(n.createdAt, t)}</span>
                      {isUnread && <span style={{ width: 7, height: 7, borderRadius: 4, background: 'var(--blue-600)', flexShrink: 0 }} />}
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--app-ink2)', lineHeight: 1.5 }}>{n.body}</div>
                  {n.projectName && (
                    <div style={{ marginTop: 7, display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', background: 'var(--ink-50)', borderRadius: 6, fontSize: 11.5, color: 'var(--app-ink3)' }}>
                      <Ico.folder style={{ fontSize: 11 }} /> {n.projectName}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
