import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import { getSession, setSession, clearSession } from '../auth/session'

// Used only for the refresh call — no interceptors, avoids re-triggering on 401
const rawClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const session = getSession()
  if (session?.token) {
    config.headers.Authorization = `Bearer ${session.token}`
  }
  return config
})

let refreshing: Promise<string | null> | null = null

/** Clears the session and sends the user to /login with the session-ended message. */
export type LogoutReason = 'ACCOUNT_BANNED' | 'ACCOUNT_DISABLED'

export const ACCOUNT_CODES: readonly string[] = ['ACCOUNT_BANNED', 'ACCOUNT_DISABLED']

export function isAccountCode(code: unknown): code is LogoutReason {
  return typeof code === 'string' && ACCOUNT_CODES.includes(code)
}

/**
 * Clears the session and sends the user to /login. The notice stored for the sign-in page is
 * the session-expired message ('1') or, for banned/disabled accounts (US-4), the error code.
 */
export function forceLogout(reason?: LogoutReason): void {
  clearSession()
  sessionStorage.setItem('fis_session_expired', reason ?? '1')
  window.dispatchEvent(new Event('auth:logout'))
}

/** Single-flight token refresh shared by the axios interceptor and the STOMP clients. */
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshing) {
    refreshing = doRefresh().finally(() => {
      refreshing = null
    })
  }
  return refreshing
}

async function doRefresh(): Promise<string | null> {
  const session = getSession()
  if (!session?.refreshToken) return null
  try {
    const { data } = await rawClient.post<{
      success: boolean
      data: { token: string; refreshToken: string } | null
    }>('/api/auth/refresh', { refreshToken: session.refreshToken })
    if (data.success && data.data) {
      setSession({ ...session, token: data.data.token, refreshToken: data.data.refreshToken })
      return data.data.token
    }
  } catch {
    // refresh request itself failed (network error, 5xx, etc.)
  }
  forceLogout()
  return null
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    // US-4: banned/disabled account -> end the session, no refresh. Other 403s fall through
    // untouched so callers show the backend message.
    const code = error.response?.status === 403 ? error.response.data?.code : undefined
    if (isAccountCode(code)) forceLogout(code)
    if (error.response?.status === 401 && !original._retry && getSession()?.refreshToken) {
      original._retry = true
      const newToken = await refreshAccessToken()
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`
        return apiClient(original)
      }
    }
    return Promise.reject(error)
  },
)
