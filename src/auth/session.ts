export interface AuthSession {
  token: string
  refreshToken: string
  userId: number
  email: string
  fullName: string
  role: 'ADMIN' | 'CUSTOMER'
}

const KEY = 'fis_session'

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as AuthSession) : null
  } catch {
    return null
  }
}

export function setSession(session: AuthSession): void {
  localStorage.setItem(KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(KEY)
}
