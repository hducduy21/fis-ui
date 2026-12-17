import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AxiosError } from 'axios'
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { apiClient } from './client'
import { clearSession, setSession } from '../auth/session'

type Reply = { status: number; data: unknown }

function mockServer(replies: Reply[]) {
  const calls: string[] = []
  const adapter: AxiosAdapter = (config: InternalAxiosRequestConfig) => {
    calls.push(config.url ?? '')
    const r = replies.shift() ?? { status: 200, data: {} }
    const res = { data: r.data, status: r.status, statusText: '', headers: {}, config }
    if (r.status < 400) return Promise.resolve(res)
    return Promise.reject({ isAxiosError: true, config, response: res } as AxiosError)
  }
  apiClient.defaults.adapter = adapter
  return calls
}

const session = { token: 't', refreshToken: 'r', user: { id: '1', email: 'a@b.c', role: 'USER' } }

describe('apiClient 403 handling (US-4)', () => {
  const onLogout = vi.fn()
  beforeEach(() => {
    sessionStorage.clear()
    setSession(session as never)
    window.addEventListener('auth:logout', onLogout)
  })
  afterEach(() => {
    window.removeEventListener('auth:logout', onLogout)
    onLogout.mockReset()
    clearSession()
  })

  it.each(['ACCOUNT_BANNED', 'ACCOUNT_DISABLED'])(
    '%s clears the session without refresh',
    async (code) => {
      const calls = mockServer([{ status: 403, data: { success: false, message: 'x', code } }])
      await expect(apiClient.get('/api/x')).rejects.toBeTruthy()
      expect(calls).toEqual(['/api/x'])
      expect(localStorage.getItem('orivo_session')).toBeNull()
      expect(sessionStorage.getItem('orivo_session_expired')).toBe(code)
      expect(onLogout).toHaveBeenCalledTimes(1)
    },
  )

  it('other 403 keeps the session, no refresh, error reaches the caller', async () => {
    const calls = mockServer([
      { status: 403, data: { success: false, message: 'No access', code: 'FORBIDDEN_ACCESS' } },
    ])
    await expect(apiClient.get('/api/x')).rejects.toMatchObject({ response: { status: 403 } })
    expect(calls).toEqual(['/api/x'])
    expect(localStorage.getItem('orivo_session')).not.toBeNull()
    expect(onLogout).not.toHaveBeenCalled()
  })
})

describe('apiClient 401 without a stored session (TC-US48-027)', () => {
  const unauthorized: AxiosAdapter = (config) =>
    Promise.reject(
      new AxiosError('401', undefined, config, undefined, {
        status: 401,
        statusText: '',
        headers: {},
        config,
        data: {},
      }),
    )
  const listener = vi.fn()

  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    listener.mockReset()
    window.addEventListener('auth:logout', listener)
    apiClient.defaults.adapter = unauthorized
  })
  afterEach(() => window.removeEventListener('auth:logout', listener))

  it('ends the session when a protected call is refused', async () => {
    await expect(apiClient.get('/api/projects/p1')).rejects.toBeTruthy()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('leaves auth endpoints to their callers', async () => {
    await expect(apiClient.post('/api/auth/login', {})).rejects.toBeTruthy()
    expect(listener).not.toHaveBeenCalled()
  })
})
