import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AxiosAdapter, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { apiClient, rawClient } from './client'
import { clearSession, getSession, setSession } from '../auth/session'

function adapterOf(status: number, data: unknown, calls: string[]): AxiosAdapter {
  return (config: InternalAxiosRequestConfig) => {
    calls.push(config.url ?? '')
    const res = { data, status, statusText: '', headers: {}, config }
    if (status < 400) return Promise.resolve(res)
    return Promise.reject({ isAxiosError: true, config, response: res } as AxiosError)
  }
}

describe('apiClient 401 after a successful refresh (BUG-132)', () => {
  const onLogout = vi.fn()
  beforeEach(() => {
    sessionStorage.clear()
    setSession({ token: 't', refreshToken: 'r' } as never)
    window.addEventListener('auth:logout', onLogout)
  })
  afterEach(() => {
    window.removeEventListener('auth:logout', onLogout)
    onLogout.mockReset()
    clearSession()
  })

  it('ends the session once when the retried request is 401 again, without looping', async () => {
    const refreshCalls: string[] = []
    const apiCalls: string[] = []
    rawClient.defaults.adapter = adapterOf(
      200,
      { success: true, data: { token: 'n', refreshToken: 'nr' } },
      refreshCalls,
    )
    apiClient.defaults.adapter = adapterOf(401, { message: 'Unauthorized' }, apiCalls)
    await expect(apiClient.get('/api/projects')).rejects.toMatchObject({
      response: { status: 401 },
    })
    expect(apiCalls).toEqual(['/api/projects', '/api/projects'])
    expect(refreshCalls).toHaveLength(1)
    expect(getSession()).toBeNull()
    expect(sessionStorage.getItem('orivo_session_expired')).toBe('1')
    expect(onLogout).toHaveBeenCalledTimes(1)
  })
})
