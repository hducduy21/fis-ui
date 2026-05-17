import { useState, type JSX } from 'react'
import { Card, Ico } from '../../components/shared'
import { MOCK } from '../../data/mock'

type Filter = 'all' | 'unread' | 'design' | 'payment'

const ICO_BY_KIND: Record<string, JSX.Element> = {
  design: <Ico.doc />,
  payment: <Ico.card />,
  upload: <Ico.upload />,
  system: <Ico.spark />,
}

const COLOR_BY_KIND: Record<string, string> = {
  design: 'var(--blue-600)',
  payment: '#F59E0B',
  upload: '#7C3AED',
  system: '#10B981',
}

export function ScreenNotifications() {
  const [filter, setFilter] = useState<Filter>('all')
  const [localRead, setLocalRead] = useState<Set<number>>(new Set())

  const notifs = MOCK.notifications
  const shown = notifs.filter((n) => {
    if (filter === 'unread') return !n.read && !localRead.has(n.id)
    if (filter === 'design') return n.kind === 'design'
    if (filter === 'payment') return n.kind === 'payment'
    return true
  })

  function markRead(id: number) {
    setLocalRead((prev) => new Set([...prev, id]))
  }

  function markAllRead() {
    setLocalRead(new Set(notifs.map((n) => n.id)))
  }

  const unreadCount = notifs.filter((n) => !n.read && !localRead.has(n.id)).length

  const filters: { k: Filter; l: string }[] = [
    { k: 'all', l: 'All' },
    { k: 'unread', l: `Unread${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
    { k: 'design', l: 'Design' },
    { k: 'payment', l: 'Payments' },
  ]

  return (
    <div style={{ padding: '28px 36px', maxWidth: 680, margin: '0 auto' }}>
      {/* Header actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 4, padding: 4, background: 'var(--ink-100)', borderRadius: 10 }}>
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
            Mark all as read
          </button>
        )}
      </div>

      {/* List */}
      {shown.length === 0 ? (
        <Card pad={40}>
          <div style={{ textAlign: 'center', color: 'var(--app-ink3)' }}>
            <Ico.bell style={{ fontSize: 28, display: 'block', margin: '0 auto 12px' }} />
            <div style={{ fontSize: 14, fontWeight: 600 }}>All caught up!</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>No notifications here</div>
          </div>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {shown.map((n) => {
            const isUnread = !n.read && !localRead.has(n.id)
            const color = COLOR_BY_KIND[n.kind] ?? 'var(--app-ink3)'
            const icon = ICO_BY_KIND[n.kind] ?? <Ico.bell />

            return (
              <div key={n.id} onClick={() => markRead(n.id)} style={{
                display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px',
                background: isUnread ? 'var(--blue-50)' : 'var(--app-surface)',
                borderRadius: 12, cursor: 'pointer',
                border: `1px solid ${isUnread ? 'rgba(11,95,255,.12)' : 'var(--app-border)'}`,
              }}>
                {/* Icon circle */}
                <div style={{ width: 38, height: 38, borderRadius: 19, background: `${color}18`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}>{icon}</div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--app-ink)', lineHeight: 1.4 }}>{n.title}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <span style={{ fontSize: 11.5, color: 'var(--app-ink3)', whiteSpace: 'nowrap' }}>{n.when}</span>
                      {isUnread && <span style={{ width: 7, height: 7, borderRadius: 4, background: 'var(--blue-600)', flexShrink: 0 }} />}
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--app-ink2)', lineHeight: 1.5 }}>{n.body}</div>
                  {n.project && (
                    <div style={{ marginTop: 7, display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', background: 'var(--ink-50)', borderRadius: 6, fontSize: 11.5, color: 'var(--app-ink3)' }}>
                      <Ico.folder style={{ fontSize: 11 }} /> {n.project}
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
