import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import { getSession, setSession, clearSession, isJwtExpired } from '../auth/session'

// Used only for the refresh call — no interceptors, avoids re-triggering on 401. Exported for tests.
export const rawClient = axios.create({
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
  sessionStorage.setItem('orivo_session_expired', reason ?? '1')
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

/** Backoff for refresh retries after a transient failure (BUG-048). */
export const REFRESH_RETRY_BASE_MS = 1000
export const REFRESH_RETRY_MAX_MS = 30000

/** No HTTP response (offline, DNS, CORS), 5xx, 408 and 429 are retried; other statuses end the session. */
function isTransientRefreshError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return true
  const status = error.response?.status
  return status === undefined || status >= 500 || status === 408 || status === 429
}

/** Session cap: the refresh token `exp` is never later than sign-in + 30 days (US-5). */
function isRefreshTokenExpired(token: string): boolean {
  return isJwtExpired(token) === true // not decodable: let the server decide
}

/** Waits `ms`, or less if the browser reports it is back online. */
function waitForRetry(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer)
      window.removeEventListener('online', done)
      resolve()
    }
    const timer = setTimeout(done, ms)
    window.addEventListener('online', done)
  })
}

/**
 * Refreshes the token pair. A network error (no HTTP response) or a 5xx keeps the session and
 * retries with backoff, resuming at once on `online` (BUG-048). The session is ended only by a
 * real refusal (401/403/other 4xx; 403 account codes keep their reason) or the session cap.
 */
async function doRefresh(): Promise<string | null> {
  for (let attempt = 0; ; attempt += 1) {
    const session = getSession()
    if (!session?.refreshToken) return null // logged out meanwhile
    if (isRefreshTokenExpired(session.refreshToken)) {
      forceLogout()
      return null
    }
    try {
      const { data } = await rawClient.post<{
        success: boolean
        data: { token: string; refreshToken: string } | null
      }>('/api/auth/refresh', { refreshToken: session.refreshToken })
      if (data.success && data.data) {
        setSession({ ...session, token: data.data.token, refreshToken: data.data.refreshToken })
        return data.data.token
      }
      forceLogout()
      return null
    } catch (error) {
      if (!isTransientRefreshError(error)) {
        const code = axios.isAxiosError(error)
          ? (error.response?.data as { code?: unknown } | undefined)?.code
          : undefined
        forceLogout(isAccountCode(code) ? code : undefined)
        return null
      }
    }
    await waitForRetry(Math.min(REFRESH_RETRY_BASE_MS * 2 ** attempt, REFRESH_RETRY_MAX_MS))
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    // US-4: banned/disabled account -> end the session, no refresh. Other 403s fall through
    // untouched so callers show the backend message.
    const code = error.response?.status === 403 ? error.response.data?.code : undefined
    if (isAccountCode(code)) forceLogout(code)
    // TC-US48-027: the stored session vanished mid-way, so the request went out without a token.
    // Auth endpoints answer 401 to signed-out users by design.
    if (
      error.response?.status === 401 &&
      !original.headers.Authorization &&
      !original.url?.startsWith('/api/auth/') &&
      !getSession()
    ) {
      forceLogout()
    }
    if (error.response?.status === 401 && !original._retry && getSession()?.refreshToken) {
      original._retry = true
      const newToken = await refreshAccessToken()
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`
        try {
          return await apiClient(original)
        } catch (retryError) {
          // BUG-132: the fresh token was refused too -> the session is unusable; end it once
          // (the retry has `_retry`, so this cannot loop).
          if (axios.isAxiosError(retryError) && retryError.response?.status === 401) forceLogout()
          throw retryError
        }
      }
    }
    return Promise.reject(error)
  },
)

export const LOGIN_THROTTLED_CODE = 'TOO_MANY_LOGIN_ATTEMPTS'

/**
 * US-7: login throttle (429 + code). Returns the wait in whole minutes (ceil of Retry-After),
 * `null` minutes when the header is missing/invalid, or `undefined` when the error is not a throttle.
 */
export function loginThrottleOf(error: unknown): { minutes: number | null } | undefined {
  if (!axios.isAxiosError(error) || error.response?.status !== 429) return undefined
  const data = error.response.data as { code?: unknown } | undefined
  if (data?.code !== LOGIN_THROTTLED_CODE) return undefined
  const raw = error.response.headers?.['retry-after']
  const seconds = Number(Array.isArray(raw) ? raw[0] : raw)
  return { minutes: Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds / 60) : null }
}
