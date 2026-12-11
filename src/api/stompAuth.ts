import { Client } from '@stomp/stompjs'
import type { IFrame, IStompSocket } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { getSession } from '../auth/session'
import { forceLogout, isAccountCode, refreshAccessToken } from './client'
import type { LogoutReason } from './client'

/** Max consecutive failed (re)connects before the client stops retrying. */
export const MAX_RECONNECT_FAILURES = 5
const BASE_DELAY_MS = 2000
const MAX_DELAY_MS = 30000

export interface StompAuthDeps {
  getToken: () => string | null
  refresh: () => Promise<string | null>
  logout: (reason: LogoutReason) => void
  setAuthHeader: (value: string) => void
  setReconnectDelay: (ms: number) => void
  stop: () => void
}

/**
 * Reconnect/refresh policy for an authenticated STOMP client (US-6).
 * The server rejects a frame with an ERROR frame whose `message` header is the code
 * (TOKEN_EXPIRED, ACCOUNT_BANNED, ACCOUNT_DISABLED, ...) and the client must reconnect
 * with a fresh token.
 */
export function createStompAuthHandlers(deps: StompAuthDeps) {
  let needsRefresh = false
  let failures = 0
  let stopped = false

  const stop = () => {
    stopped = true
    deps.stop()
  }

  const markFailure = () => {
    if (stopped) return
    failures += 1
    if (failures > MAX_RECONNECT_FAILURES) {
      stop()
      return
    }
    needsRefresh = true
    deps.setReconnectDelay(Math.min(BASE_DELAY_MS * 2 ** (failures - 1), MAX_DELAY_MS))
  }

  return {
    beforeConnect: async () => {
      if (stopped) return
      let token: string | null
      if (needsRefresh) {
        token = await deps.refresh() // on failure the shared refresh already logged the user out
        needsRefresh = false
      } else {
        token = deps.getToken()
      }
      if (!token) {
        stop()
        return
      }
      deps.setAuthHeader(`Bearer ${token}`)
    },
    onConnect: () => {
      failures = 0
      needsRefresh = false
      deps.setReconnectDelay(BASE_DELAY_MS)
    },
    onStompError: (frame: Pick<IFrame, 'headers'>) => {
      const code = frame.headers?.message ?? ''
      if (isAccountCode(code)) {
        stop()
        deps.logout(code)
        return
      }
      markFailure()
    },
    onWebSocketClose: () => {
      // An ERROR frame is normally followed by a close; count one failure per cycle.
      if (needsRefresh) return
      markFailure()
    },
  }
}

export interface ChatClientCallbacks {
  onConnect: () => void
  onDisconnect: () => void
  /** ERROR frame received; `code` is its `message` header (called before reconnect/stop handling). */
  onError?: (code: string) => void
  /** Underlying socket closed. */
  onSocketClose?: () => void
  /** The client stopped for good (refresh failed, account code, retry cap). */
  onStopped?: () => void
}

/** STOMP client for chat: fresh token on every connect, refresh + reconnect on auth errors. */
export function createChatClient(url: string, cb: ChatClientCallbacks): Client {
  const client: Client = new Client({
    webSocketFactory: () => new SockJS(url) as unknown as IStompSocket,
    reconnectDelay: BASE_DELAY_MS,
  })
  const handlers = createStompAuthHandlers({
    getToken: () => getSession()?.token ?? null,
    refresh: refreshAccessToken,
    logout: forceLogout,
    setAuthHeader: (value) => {
      client.connectHeaders = { ...client.connectHeaders, Authorization: value }
    },
    setReconnectDelay: (ms) => {
      client.reconnectDelay = ms
    },
    stop: () => {
      cb.onStopped?.()
      void client.deactivate()
    },
  })
  client.beforeConnect = handlers.beforeConnect
  client.onConnect = () => {
    handlers.onConnect()
    cb.onConnect()
  }
  client.onDisconnect = cb.onDisconnect
  client.onStompError = (frame) => {
    cb.onDisconnect()
    cb.onError?.(frame.headers?.message ?? '')
    handlers.onStompError(frame)
  }
  client.onWebSocketClose = () => {
    cb.onDisconnect()
    cb.onSocketClose?.()
    handlers.onWebSocketClose()
  }
  return client
}
