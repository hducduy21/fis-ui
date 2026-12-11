import { isAccountCode } from './client'

/** How long an unconfirmed send is tracked before it is assumed delivered. */
export const OUTBOX_GRACE_MS = 15000
/** Total publishes per message: the first send plus one resend after reconnect. */
export const MAX_SEND_ATTEMPTS = 2

/** ERROR codes after which the dropped SEND is resent once the client has reconnected. */
const RETRYABLE_CODES = ['TOKEN_EXPIRED']

export interface OutboxMessage {
  channelId: string
  content: string
}

interface Entry extends OutboxMessage {
  attempts: number
  sentAt: number
  state: 'pending' | 'retry'
}

export interface ChatOutboxDeps {
  publish: (channelId: string, content: string) => void
  /** The message was not delivered and will not be retried; the UI must show it. */
  onFailed: (msg: OutboxMessage) => void
  now?: () => number
}

/**
 * Tracks chat SENDs until the server echoes them on the channel topic (BUG-046).
 * The server drops a SEND whose session token expired with an ERROR `TOKEN_EXPIRED`
 * and closes the socket; such messages are resent once after the client reconnected.
 * Anything that cannot be delivered is reported through `onFailed`, never dropped silently.
 */
export function createChatOutbox(deps: ChatOutboxDeps) {
  const now = deps.now ?? Date.now
  let entries: Entry[] = []

  const prune = () => {
    const t = now()
    entries = entries.filter((e) => e.state === 'retry' || t - e.sentAt < OUTBOX_GRACE_MS)
  }

  const fail = (list: Entry[]) => {
    entries = entries.filter((e) => !list.includes(e))
    for (const e of list) deps.onFailed({ channelId: e.channelId, content: e.content })
  }

  const publish = (e: Entry) => {
    e.attempts += 1
    e.sentAt = now()
    e.state = 'pending'
    deps.publish(e.channelId, e.content)
  }

  return {
    send(channelId: string, content: string) {
      prune()
      const entry: Entry = { channelId, content, attempts: 0, sentAt: 0, state: 'pending' }
      entries.push(entry)
      publish(entry)
    },

    /** Call for every own message echoed on a channel topic. */
    confirm(channelId: string, content: string) {
      const i = entries.findIndex((e) => e.channelId === channelId && e.content === content)
      if (i >= 0) entries.splice(i, 1)
    },

    /** STOMP ERROR frame `message` header. */
    handleError(code: string) {
      prune()
      const pending = entries.filter((e) => e.state === 'pending')
      if (isAccountCode(code)) {
        // The session is being cleared; there is nothing to resend to.
        entries = []
        return
      }
      if (!RETRYABLE_CODES.includes(code)) {
        fail(pending)
        return
      }
      const exhausted = pending.filter((e) => e.attempts >= MAX_SEND_ATTEMPTS)
      for (const e of pending) if (e.attempts < MAX_SEND_ATTEMPTS) e.state = 'retry'
      fail(exhausted)
    },

    /** Socket closed: sends still unconfirmed without an ERROR cannot be known delivered. */
    handleClose() {
      prune()
      fail(entries.filter((e) => e.state === 'pending'))
    },

    /** The client gave up reconnecting: nothing queued will be sent. */
    handleStopped() {
      fail([...entries])
    },

    /** Resend queued messages once; call after (re)connecting and subscribing. */
    flush() {
      for (const e of entries.filter((x) => x.state === 'retry')) publish(e)
    },

    size: () => entries.length,
  }
}

export type ChatOutbox = ReturnType<typeof createChatOutbox>

/** Puts an undelivered message back into the composer without losing what is already typed. */
export function restoreFailedInput(current: string, failed: string): string {
  return current.trim() ? `${failed}\n${current}` : failed
}
