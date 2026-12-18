import { CHAT_MAX } from '../../../data/projectLimits'
import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { Client } from '@stomp/stompjs'
import { createChatClient } from '../../../api/stompAuth'
import { createChatOutbox, restoreFailedInput } from '../../../api/chatOutbox'
import type { ChatOutbox } from '../../../api/chatOutbox'
import { chatApi } from '../../../api/chat'
import type { ChatChannelResponse, ChatMessageResponse, UnreadCountResponse } from '../../../api/chat'
import { getSession } from '../../../auth/session'
import { Avatar, Ico } from '../../../components/shared'
import { useAvatar } from '../../../hooks/useAvatar'
import { nameHue } from '../../../data/utils'
import { parseServerDate } from '../../../data/serverDate'
import type { TFn } from '../../../data/i18n'

const SOCKJS_URL = `${import.meta.env.VITE_API_BASE_URL}/ws`

function formatTime(iso: string) {
  return parseServerDate(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatDay(iso: string) {
  return parseServerDate(iso).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
}

function formatListTime(iso: string) {
  const d = parseServerDate(iso)
  const now = new Date()
  return d.toDateString() === now.toDateString()
    ? formatTime(iso)
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function SenderAvatar({ senderId, name, size = 28 }: { senderId: string; name: string; size?: number }) {
  const { src } = useAvatar(senderId)
  return <Avatar name={name} size={size} hue={nameHue(name)} src={src} />
}

function byRecent(a: ChatChannelResponse, b: ChatChannelResponse) {
  return (
    parseServerDate(b.lastMessageAt ?? b.createdAt).getTime() -
    parseServerDate(a.lastMessageAt ?? a.createdAt).getTime()
  )
}

function ChannelIcon({ type, size = 38 }: { type: ChatChannelResponse['type']; size?: number }) {
  const isSupport = type === 'SUPPORT'
  return (
    <div style={{
      width: size, height: size, borderRadius: 11, flexShrink: 0,
      background: isSupport
        ? 'linear-gradient(135deg, #FF6B2B22, #FF3B0011)'
        : 'linear-gradient(135deg, #2E5CFF22, #0B5FFF11)',
      border: isSupport ? '1px solid #FF6B2B33' : '1px solid #2E5CFF33',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 17, color: isSupport ? '#FF6B2B' : '#2E5CFF',
    }}>
      {isSupport ? <Ico.shield /> : <Ico.folder />}
    </div>
  )
}

function ChannelRow({ ch, unread, active, onClick }: {
  ch: ChatChannelResponse; unread: number; active: boolean; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%', textAlign: 'left', padding: '11px 16px',
        background: active ? 'var(--blue-50)' : 'transparent',
        border: 'none', borderBottom: '1px solid var(--app-border)',
        borderLeft: `3px solid ${active ? 'var(--blue-600)' : 'transparent'}`,
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', gap: 12,
      }}
    >
      <ChannelIcon type={ch.type} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <div style={{
            flex: 1, fontSize: 13.5, fontWeight: unread > 0 ? 700 : 600, color: 'var(--app-ink)',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {ch.name}
          </div>
          {ch.lastMessageAt && (
            <span style={{ fontSize: 11, color: 'var(--app-ink3)', flexShrink: 0 }}>{formatListTime(ch.lastMessageAt)}</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
          <span style={{ flex: 1, fontSize: 11.5, color: 'var(--app-ink3)', textTransform: 'uppercase', letterSpacing: '.05em', fontWeight: 600 }}>
            {ch.type}
          </span>
          {unread > 0 && (
            <span style={{
              background: '#FF3B30', color: '#fff', borderRadius: 10, padding: '1px 6px',
              fontSize: 10.5, fontWeight: 700, lineHeight: 1.6, minWidth: 18, textAlign: 'center',
            }}>
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </div>
      </div>
    </button>
  )
}

type Filter = 'all' | 'PROJECT' | 'SUPPORT'

export function ScreenAdminMessages({ t }: { t: TFn }) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [channels, setChannels] = useState<ChatChannelResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Record<string, ChatMessageResponse[]>>({})
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const [sendFailed, setSendFailed] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const stompRef = useRef<Client | null>(null)
  const outboxRef = useRef<ChatOutbox | null>(null)
  const activeIdRef = useRef<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const channelsRef = useRef<ChatChannelResponse[]>([])
  const unreadRef = useRef<Record<string, number>>({})

  useEffect(() => { activeIdRef.current = activeId }, [activeId])
  useEffect(() => { channelsRef.current = channels }, [channels])
  useEffect(() => { unreadRef.current = unreadCounts }, [unreadCounts])

  // Load all channels
  useEffect(() => {
    chatApi.getChannels()
      .then((g) => {
        const all = [...g.projectChannels, ...g.supportChannels]
        setChannels(all)
        setUnreadCounts(Object.fromEntries(all.map((ch) => [ch.id, ch.unreadCount])))
      })
      .finally(() => setLoading(false))
  }, [])

  // STOMP connection for the lifetime of the page
  useEffect(() => {
    if (!getSession()) return
    let destroyed = false

    const outbox = createChatOutbox({
      publish: (channelId, content) =>
        client.publish({ destination: `/app/chat/${channelId}`, body: JSON.stringify({ content }) }),
      onFailed: ({ content }) => {
        if (destroyed) return
        setInput((prev) => restoreFailedInput(prev, content))
        setSendFailed(true)
      },
    })
    const client = createChatClient(SOCKJS_URL, {
      onConnect: () => { if (!destroyed) setConnected(true) },
      onDisconnect: () => { if (!destroyed) setConnected(false) },
      onError: outbox.handleError,
      onSocketClose: outbox.handleClose,
      onStopped: outbox.handleStopped,
    })
    client.activate()
    stompRef.current = client
    outboxRef.current = outbox

    return () => {
      destroyed = true
      outboxRef.current = null
      client.deactivate()
      stompRef.current = null
      setConnected(false)
    }
  }, [])

  // Realtime unread counts — also bumps the channel to the top of the list
  useEffect(() => {
    if (!connected) return
    const client = stompRef.current
    if (!client?.connected) return

    const sub = client.subscribe('/user/queue/unread', (frame) => {
      const update: UnreadCountResponse = JSON.parse(frame.body)
      if (update.channelId === activeIdRef.current) {
        // Already looking at it — keep it read
        if (update.unreadCount > 0) chatApi.markAsRead(update.channelId).catch(() => {})
        setUnreadCounts((prev) => ({ ...prev, [update.channelId]: 0 }))
        return
      }
      if (update.unreadCount > (unreadRef.current[update.channelId] ?? 0)) {
        const now = new Date().toISOString()
        setChannels((chs) => chs.map((ch) => (ch.id === update.channelId ? { ...ch, lastMessageAt: now } : ch)))
      }
      setUnreadCounts((prev) => ({ ...prev, [update.channelId]: update.unreadCount }))
      // A channel we haven't seen before (new customer/project) — refresh the list
      if (!channelsRef.current.some((ch) => ch.id === update.channelId)) {
        chatApi.getChannels().then((g) => setChannels([...g.projectChannels, ...g.supportChannels]))
      }
    })
    return () => sub.unsubscribe()
  }, [connected])

  // Fetch history when the active channel changes
  useEffect(() => {
    if (activeId === null) return
    chatApi.getMessages(activeId).then((msgs) => {
      setMessages((prev) => ({ ...prev, [activeId]: [...msgs].reverse() }))
    })
  }, [activeId])

  // Subscribe to the active channel topic
  useEffect(() => {
    if (!connected || activeId === null) return
    const client = stompRef.current
    if (!client?.connected) return

    const sub = client.subscribe(`/topic/channel/${activeId}`, (frame) => {
      const msg: ChatMessageResponse = JSON.parse(frame.body)
      if (msg.senderId === getSession()?.userId) outboxRef.current?.confirm(msg.channelId, msg.content)
      setMessages((prev) => {
        const list = prev[msg.channelId] ?? []
        if (list.some((m) => m.id === msg.id)) return prev
        return { ...prev, [msg.channelId]: [...list, msg] }
      })
      setChannels((chs) => chs.map((ch) => (ch.id === msg.channelId ? { ...ch, lastMessageAt: msg.createdAt } : ch)))
    })
    return () => sub.unsubscribe()
  }, [connected, activeId])

  // Resend messages dropped by a TOKEN_EXPIRED rejection, after the topic is re-subscribed
  useEffect(() => {
    if (connected && stompRef.current?.connected) outboxRef.current?.flush()
  }, [connected, activeId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, activeId])

  const openChannel = useCallback((channelId: string) => {
    setActiveId(channelId)
    setInput('')
    setSendFailed(false)
    setUnreadCounts((prev) => ({ ...prev, [channelId]: 0 }))
    chatApi.markAsRead(channelId).catch(() => {})
    setTimeout(() => inputRef.current?.focus(), 0)
  }, [])

  // Email deep link `?channel={id}`: open that conversation once the list is loaded; an unknown or
  // foreign id leaves the default view. The param is dropped so a later manual choice is not undone.
  const linkedChannel = searchParams.get('channel')
  useEffect(() => {
    if (!linkedChannel || loading) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot request from the URL; no render-time source to derive it from
    if (channels.some((ch) => ch.id === linkedChannel)) openChannel(linkedChannel)
    setSearchParams({}, { replace: true })
  }, [linkedChannel, loading, channels, openChannel, setSearchParams])

  const sendMessage = useCallback(() => {
    const text = input.trim()
    if (!text || activeId === null || !stompRef.current?.connected || !outboxRef.current) return
    outboxRef.current.send(activeId, text)
    setSendFailed(false)
    setInput('')
    if (inputRef.current) inputRef.current.style.height = 'auto'
    inputRef.current?.focus()
  }, [input, activeId])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      sendMessage()
    }
  }

  const visibleChannels = useMemo(() => {
    const q = query.trim().toLowerCase()
    return channels
      .filter((ch) => filter === 'all' || ch.type === filter)
      .filter((ch) => !q || ch.name.toLowerCase().includes(q))
      .sort(byRecent)
  }, [channels, filter, query])

  const unreadByType = useMemo(() => {
    const acc = { all: 0, PROJECT: 0, SUPPORT: 0 }
    for (const ch of channels) {
      const n = unreadCounts[ch.id] ?? 0
      acc.all += n
      acc[ch.type] += n
    }
    return acc
  }, [channels, unreadCounts])

  const activeChannel = channels.find((c) => c.id === activeId)
  const activeMessages = activeId !== null ? (messages[activeId] ?? []) : []
  const myId = getSession()?.userId
  const canSend = connected && !!input.trim() && activeId !== null

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: t('admin.projects.filter_all') },
    { key: 'PROJECT', label: t('admin.messages.projects') },
    { key: 'SUPPORT', label: t('admin.messages.support') },
  ]

  return (
    <div
      className={`admin-inbox${activeId ? ' has-active' : ''}`}
      style={{ display: 'flex', height: 'calc(100vh - var(--app-topbar-h))', background: 'var(--app-surface)' }}
    >
      {/* Channel list */}
      <aside
        className="admin-inbox-list"
        style={{ width: 340, flexShrink: 0, borderRight: '1px solid var(--app-border)', display: 'flex', flexDirection: 'column', minHeight: 0 }}
      >
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid var(--app-border)' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px',
            background: 'var(--app-bg)', border: '1px solid var(--app-border)', borderRadius: 8,
          }}>
            <Ico.search style={{ fontSize: 14, color: 'var(--app-ink3)' }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('admin.messages.search')}
              style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 13, fontFamily: 'inherit', color: 'var(--app-ink)' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            {filters.map((f) => {
              const on = filter === f.key
              const n = unreadByType[f.key]
              return (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  style={{
                    padding: '5px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer',
                    border: `1px solid ${on ? 'var(--blue-600)' : 'var(--app-border)'}`,
                    background: on ? 'var(--blue-50)' : 'transparent',
                    color: on ? 'var(--blue-700)' : 'var(--app-ink2)',
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}
                >
                  {f.label}
                  {n > 0 && <span style={{ fontSize: 10.5, fontWeight: 700, color: '#FF3B30' }}>{n}</span>}
                </button>
              )
            })}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', fontSize: 13, color: 'var(--app-ink3)' }}>{t('common.loading')}</div>
          ) : visibleChannels.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', fontSize: 13, color: 'var(--app-ink3)' }}>{t('admin.messages.noChannels')}</div>
          ) : (
            visibleChannels.map((ch) => (
              <ChannelRow
                key={ch.id}
                ch={ch}
                unread={unreadCounts[ch.id] ?? 0}
                active={ch.id === activeId}
                onClick={() => openChannel(ch.id)}
              />
            ))
          )}
        </div>
      </aside>

      {/* Conversation */}
      <section className="admin-inbox-thread" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {!activeChannel ? (
          <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--app-ink3)', fontSize: 14, padding: 24 }}>
            <div style={{ fontSize: 36, opacity: 0.4, marginBottom: 10 }}><Ico.msg /></div>
            {t('admin.messages.selectChannel')}
          </div>
        ) : (
          <>
            {/* Thread header */}
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
              <button
                className="admin-inbox-back"
                onClick={() => setActiveId(null)}
                style={{
                  display: 'none', width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  background: 'transparent', border: '1px solid var(--app-border)', color: 'var(--app-ink)',
                  cursor: 'pointer', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                }}
              >‹</button>
              <ChannelIcon type={activeChannel.type} size={34} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--app-ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeChannel.name}
                </div>
                <div style={{ fontSize: 11.5, color: connected ? 'var(--accent-green, #16a34a)' : 'var(--app-ink3)', marginTop: 2 }}>
                  ● {connected ? t('admin.messages.connected') : t('admin.messages.connecting')}
                </div>
              </div>
              {activeChannel.projectId && (
                <button
                  onClick={() => navigate(`/admin/projects/${activeChannel.projectId}`)}
                  style={{
                    padding: '7px 12px', borderRadius: 8, fontSize: 12.5, fontWeight: 600, fontFamily: 'inherit',
                    background: 'transparent', border: '1px solid var(--app-border)', color: 'var(--app-ink)', cursor: 'pointer',
                  }}
                >
                  {t('admin.messages.viewProject')}
                </button>
              )}
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--app-bg)' }}>
              {activeMessages.length === 0 && (
                <div style={{ margin: 'auto', fontSize: 13, color: 'var(--app-ink3)' }}>{t('admin.messages.noMessages')}</div>
              )}
              {activeMessages.map((msg, i) => {
                const isMine = msg.senderId === myId
                const prev = activeMessages[i - 1]
                const newDay = !prev || parseServerDate(prev.createdAt).toDateString() !== parseServerDate(msg.createdAt).toDateString()
                return (
                  <div key={msg.id}>
                    {newDay && (
                      <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--app-ink3)', margin: '6px 0 12px', fontWeight: 600 }}>
                        {formatDay(msg.createdAt)}
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: isMine ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
                      {!isMine && <SenderAvatar senderId={msg.senderId} name={msg.senderName} />}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: isMine ? 'flex-end' : 'flex-start', maxWidth: '68%' }}>
                        <div style={{ fontSize: 11, color: 'var(--app-ink3)', padding: '0 2px' }}>
                          {isMine ? t('admin.messages.you') : msg.senderName}
                          {!isMine && msg.senderRole === 'ADMIN' && (
                            <span style={{ marginLeft: 4, color: 'var(--blue-600)', fontWeight: 600 }}>Orivo</span>
                          )}
                          <span style={{ marginLeft: 6 }}>{formatTime(msg.createdAt)}</span>
                        </div>
                        <div style={{
                          padding: '8px 12px', fontSize: 13.5, lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                          background: isMine ? 'linear-gradient(180deg, #2E5CFF, #0B5FFF)' : 'var(--app-surface)',
                          color: isMine ? '#fff' : 'var(--app-ink)',
                          border: isMine ? 'none' : '1px solid var(--app-border)',
                          borderRadius: isMine ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                        }}>
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {sendFailed && (
              <div role="alert" style={{ padding: '8px 20px', fontSize: 12.5, color: 'var(--accent-red, #dc2626)', borderTop: '1px solid var(--app-border)' }}>
                {t('admin.messages.sendFailed')}
              </div>
            )}

            {/* Composer */}
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--app-border)', display: 'flex', gap: 8, alignItems: 'flex-end', flexShrink: 0 }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => { setInput(e.target.value); setSendFailed(false) }}
                onKeyDown={handleKeyDown}
                maxLength={CHAT_MAX}
                placeholder={t('admin.messages.placeholder')}
                disabled={!connected}
                rows={1}
                style={{
                  flex: 1, resize: 'none', padding: '9px 12px', fontSize: 13.5, lineHeight: 1.45,
                  border: '1px solid var(--app-border)', borderRadius: 10,
                  background: 'var(--app-bg)', color: 'var(--app-ink)',
                  fontFamily: 'inherit', outline: 'none', maxHeight: 140, overflowY: 'auto',
                }}
                onInput={(e) => {
                  const el = e.currentTarget
                  el.style.height = 'auto'
                  el.style.height = `${Math.min(el.scrollHeight, 140)}px`
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!canSend}
                style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  background: 'linear-gradient(180deg, #2E5CFF, #0B5FFF)', color: '#fff', border: 'none',
                  cursor: canSend ? 'pointer' : 'not-allowed', opacity: canSend ? 1 : 0.35,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 17,
                }}
              >
                <Ico.arrow />
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
