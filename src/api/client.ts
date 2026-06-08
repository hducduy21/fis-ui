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
  clearSession()
  sessionStorage.setItem('fis_session_expired', '1')
  window.dispatchEvent(new Event('auth:logout'))
  return null
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    if (error.response?.status === 401 && !original._retry && getSession()?.refreshToken) {
      original._retry = true
      if (!refreshing) {
        refreshing = doRefresh().finally(() => {
          refreshing = null
        })
      }
      const newToken = await refreshing
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`
        return apiClient(original)
      }
    }
    return Promise.reject(error)
  },
)
