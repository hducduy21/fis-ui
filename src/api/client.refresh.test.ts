import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AxiosAdapter, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { rawClient, refreshAccessToken } from './client'
import { clearSession, getSession, setSession } from '../auth/session'

/** null = no HTTP response (network error, e.g. offline). */
type Reply = { status: number; data: unknown } | null

function mockRefresh(replies: Reply[]) {
  const calls: string[] = []
  const adapter: AxiosAdapter = (config: InternalAxiosRequestConfig) => {
    calls.push(config.url ?? '')
    const r = replies.length ? replies.shift() : null
    if (r === null || r === undefined) {
      return Promise.reject({
        isAxiosError: true,
        config,
        code: 'ERR_NETWORK',
        message: 'Network Error',
      } as AxiosError)
    }
    const res = { data: r.data, status: r.status, statusText: '', headers: {}, config }
    if (r.status < 400) return Promise.resolve(res)
    return Promise.reject({ isAxiosError: true, config, response: res } as AxiosError)
  }
  rawClient.defaults.adapter = adapter
  return calls
}

function jwt(payload: object): string {
  return `h.${btoa(JSON.stringify(payload))}.s`
}

const ok = { status: 200, data: { success: true, data: { token: 'new-t', refreshToken: 'new-r' } } }

describe('refreshAccessToken network errors (BUG-048)', () => {
  const onLogout = vi.fn()
  beforeEach(() => {
    vi.useFakeTimers()
    sessionStorage.clear()
    setSession({ token: 't', refreshToken: 'r' } as never)
    window.addEventListener('auth:logout', onLogout)
  })
  afterEach(() => {
    window.removeEventListener('auth:logout', onLogout)
    onLogout.mockReset()
    clearSession()
    vi.useRealTimers()
  })

  it('keeps the session on a network error and retries with backoff until it succeeds', async () => {
    const calls = mockRefresh([null, null, ok])
    const p = refreshAccessToken()
    await vi.advanceTimersByTimeAsync(0)
    expect(calls).toHaveLength(1)
    expect(getSession()?.token).toBe('t')
    expect(onLogout).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1000)
    expect(calls).toHaveLength(2)
    await vi.advanceTimersByTimeAsync(1999)
    expect(calls).toHaveLength(2) // second wait is 2 s
    await vi.advanceTimersByTimeAsync(1)
    await expect(p).resolves.toBe('new-t')
    expect(getSession()?.refreshToken).toBe('new-r')
    expect(onLogout).not.toHaveBeenCalled()
    expect(sessionStorage.getItem('orivo_session_expired')).toBeNull()
  })

  it('retries at once when the browser goes back online', async () => {
    const calls = mockRefresh([null, null, null, null, ok])
    const p = refreshAccessToken()
    await vi.advanceTimersByTimeAsync(1000 + 2000 + 4000)
    expect(calls).toHaveLength(4) // next wait is 8 s
    window.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(0)
    await expect(p).resolves.toBe('new-t')
    expect(calls).toHaveLength(5)
  })

  it('a 5xx is retried, not a logout', async () => {
    mockRefresh([{ status: 503, data: {} }, ok])
    const p = refreshAccessToken()
    await vi.advanceTimersByTimeAsync(1000)
    await expect(p).resolves.toBe('new-t')
    expect(onLogout).not.toHaveBeenCalled()
  })

  it('401 from refresh logs out with the session-expired notice, no retry', async () => {
    const calls = mockRefresh([
      { status: 401, data: { success: false, code: 'REFRESH_TOKEN_EXPIRED' } },
    ])
    await expect(refreshAccessToken()).resolves.toBeNull()
    expect(calls).toHaveLength(1)
    expect(getSession()).toBeNull()
    expect(sessionStorage.getItem('orivo_session_expired')).toBe('1')
    expect(onLogout).toHaveBeenCalledTimes(1)
  })

  it('403 ACCOUNT_BANNED from refresh logs out with the account reason', async () => {
    mockRefresh([{ status: 403, data: { success: false, code: 'ACCOUNT_BANNED' } }])
    await expect(refreshAccessToken()).resolves.toBeNull()
    expect(getSession()).toBeNull()
    expect(sessionStorage.getItem('orivo_session_expired')).toBe('ACCOUNT_BANNED')
  })

  it('logs out once the session cap passes while offline', async () => {
    const exp = Math.floor(Date.now() / 1000) + 2
    setSession({ token: 't', refreshToken: jwt({ exp }) } as never)
    const calls = mockRefresh([null, null, null])
    const p = refreshAccessToken()
    await vi.advanceTimersByTimeAsync(1000 + 2000)
    await expect(p).resolves.toBeNull()
    expect(calls).toHaveLength(2)
    expect(getSession()).toBeNull()
    expect(onLogout).toHaveBeenCalledTimes(1)
  })

  it('stops retrying without a second logout when the user logged out meanwhile', async () => {
    const calls = mockRefresh([null])
    const p = refreshAccessToken()
    await vi.advanceTimersByTimeAsync(0)
    clearSession()
    await vi.advanceTimersByTimeAsync(1000)
    await expect(p).resolves.toBeNull()
    expect(calls).toHaveLength(1)
    expect(onLogout).not.toHaveBeenCalled()
  })
})
