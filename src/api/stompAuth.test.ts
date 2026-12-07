import { describe, expect, it, vi } from 'vitest'
import { MAX_RECONNECT_FAILURES, createStompAuthHandlers } from './stompAuth'

function setup(initialToken: string | null = 'old', refreshResult: string | null = 'new') {
  let token = initialToken
  const deps = {
    getToken: vi.fn(() => token),
    refresh: vi.fn(async () => refreshResult),
    logout: vi.fn(),
    setAuthHeader: vi.fn(),
    setReconnectDelay: vi.fn(),
    stop: vi.fn(),
  }
  return { deps, h: createStompAuthHandlers(deps), setToken: (t: string | null) => (token = t) }
}

const err = (message: string) => ({ headers: { message } })

describe('createStompAuthHandlers', () => {
  it('beforeConnect uses the latest token, not one captured earlier', async () => {
    const { deps, h, setToken } = setup()
    await h.beforeConnect()
    expect(deps.setAuthHeader).toHaveBeenLastCalledWith('Bearer old')
    setToken('rotated')
    await h.beforeConnect()
    expect(deps.setAuthHeader).toHaveBeenLastCalledWith('Bearer rotated')
    expect(deps.refresh).not.toHaveBeenCalled()
  })

  it('TOKEN_EXPIRED error refreshes once and reconnects with the new token', async () => {
    const { deps, h } = setup()
    h.onStompError(err('TOKEN_EXPIRED'))
    h.onWebSocketClose() // follow-up close of the same failure
    await h.beforeConnect()
    expect(deps.refresh).toHaveBeenCalledTimes(1)
    expect(deps.setAuthHeader).toHaveBeenLastCalledWith('Bearer new')
    expect(deps.stop).not.toHaveBeenCalled()
    await h.beforeConnect()
    expect(deps.refresh).toHaveBeenCalledTimes(1)
  })

  it('socket close without ERROR also refreshes before reconnecting', async () => {
    const { deps, h } = setup()
    h.onWebSocketClose()
    await h.beforeConnect()
    expect(deps.refresh).toHaveBeenCalledTimes(1)
  })

  it('does not reconnect when refresh fails', async () => {
    const { deps, h } = setup('old', null)
    h.onStompError(err('TOKEN_EXPIRED'))
    await h.beforeConnect()
    expect(deps.stop).toHaveBeenCalled()
    expect(deps.setAuthHeader).not.toHaveBeenCalled()
  })

  it.each(['ACCOUNT_BANNED', 'ACCOUNT_DISABLED'])(
    '%s logs out without refresh or retry',
    async (code) => {
      const { deps, h } = setup()
      h.onStompError(err(code))
      expect(deps.logout).toHaveBeenCalledTimes(1)
      expect(deps.logout).toHaveBeenCalledWith(code)
      expect(deps.stop).toHaveBeenCalled()
      await h.beforeConnect()
      expect(deps.refresh).not.toHaveBeenCalled()
      expect(deps.setAuthHeader).not.toHaveBeenCalled()
    },
  )

  it('stops after too many consecutive failures and resets on connect', () => {
    const { deps, h } = setup()
    for (let i = 0; i < MAX_RECONNECT_FAILURES; i++) h.onStompError(err('TOKEN_EXPIRED'))
    expect(deps.stop).not.toHaveBeenCalled()
    h.onConnect()
    for (let i = 0; i < MAX_RECONNECT_FAILURES; i++) h.onStompError(err('TOKEN_EXPIRED'))
    expect(deps.stop).not.toHaveBeenCalled()
    h.onStompError(err('TOKEN_EXPIRED'))
    expect(deps.stop).toHaveBeenCalled()
  })

  it('stops when there is no token at all', async () => {
    const { deps, h } = setup(null)
    await h.beforeConnect()
    expect(deps.stop).toHaveBeenCalled()
  })
})
