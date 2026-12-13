import { vi } from 'vitest'
import type { ChatClientCallbacks } from '../api/stompAuth'

/** In-memory stand-in for `createChatClient` used by chat screen tests. */
export function createFakeChat() {
  const state: { cb: ChatClientCallbacks | null } = { cb: null }
  const subs: Record<string, (frame: { body: string }) => void> = {}
  const client = {
    connected: false,
    activate: vi.fn(),
    deactivate: vi.fn(),
    publish: vi.fn(),
    subscribe: vi.fn((dest: string, fn: (frame: { body: string }) => void) => {
      subs[dest] = fn
      return { unsubscribe: vi.fn() }
    }),
  }
  const factory = (_url: string, cb: ChatClientCallbacks) => {
    state.cb = cb
    return client
  }
  const cb = () => {
    if (!state.cb) throw new Error('chat client not created')
    return state.cb
  }
  return {
    client,
    subs,
    factory,
    connect: () => {
      client.connected = true
      cb().onConnect()
    },
    /** Server rejects a frame with an ERROR and closes the socket. */
    reject: (code: string) => {
      client.connected = false
      cb().onDisconnect()
      cb().onError?.(code)
      cb().onSocketClose?.()
    },
    stopped: () => cb().onStopped?.(),
    sentBodies: () => client.publish.mock.calls.map((c) => (c[0] as { body: string }).body),
  }
}
