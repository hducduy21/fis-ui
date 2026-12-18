import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { forceLogout, refreshAccessToken } from '../api/client'
import { AccessDenied } from '../components/AccessDenied'
import type { TFn } from '../data/i18n'
import { useAuth } from './AuthContext'
import { getSession, hasUsableAccessToken, type AuthSession } from './session'

type Gate = 'ready' | 'refreshing' | 'login'

/**
 * BUG-066: a protected route renders only with a usable stored access token, or after a
 * successful refresh when the token is missing/expired. A malformed stored value (e.g.
 * `{"role":"ADMIN"}`) is dropped by `getSession`, so the guard sees no session and redirects.
 * A refused refresh ends the session (`forceLogout`), which also leads to one redirect.
 *
 * TC-US48-027: the storage is re-read on every render (the guards re-render on each navigation),
 * so a session removed mid-way (devtools, another tab) ends here before the next screen mounts.
 */
function useSessionGate(): Gate {
  const { session } = useAuth()
  const lost = session !== null && getSession() === null
  const needsRefresh = session !== null && !lost && !hasUsableAccessToken(session)
  const [result, setResult] = useState<{ session: AuthSession; ok: boolean } | null>(null)

  useEffect(() => {
    if (!session || !needsRefresh) return
    let alive = true
    refreshAccessToken().then(
      (token) => {
        if (alive) setResult({ session, ok: token !== null })
      },
      () => {
        if (alive) setResult({ session, ok: false })
      },
    )
    return () => {
      alive = false
    }
  }, [session, needsRefresh])

  useEffect(() => {
    if (lost) forceLogout() // clears the context state too, which leads to the redirect
  }, [lost])

  if (!session) return 'login'
  if (lost) return 'refreshing'
  if (!needsRefresh) return 'ready'
  if (result?.session === session) return result.ok ? 'ready' : 'login'
  return 'refreshing'
}

function SessionCheck() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="min-h-screen"
      style={{ background: 'var(--app-bg)' }}
    />
  )
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const gate = useSessionGate()
  const location = useLocation()
  if (gate === 'login') {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  if (gate === 'refreshing') return <SessionCheck />
  return <>{children}</>
}

/** Signed-in non-admins get the access-denied page; the children (and their API calls) never mount. */
export function AdminRoute({ t, children }: { t: TFn; children: ReactNode }) {
  const gate = useSessionGate()
  const { session } = useAuth()
  const location = useLocation()
  if (gate === 'login' || !session) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  if (gate === 'refreshing') return <SessionCheck />
  if (session.role !== 'ADMIN') {
    return <AccessDenied t={t} standalone />
  }
  return <>{children}</>
}

/**
 * BUG-102 / TC-US11-029: customer routes (`/app/*`) show the access-denied page to a signed-in
 * ADMIN (no customer shell, no API call, no redirect). Non-admins behave as with `ProtectedRoute`.
 */
export function CustomerRoute({ t, children }: { t: TFn; children: ReactNode }) {
  const gate = useSessionGate()
  const { session } = useAuth()
  const location = useLocation()
  if (gate === 'login' || !session) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  if (gate === 'refreshing') return <SessionCheck />
  if (session.role === 'ADMIN') return <AccessDenied t={t} standalone />
  return <>{children}</>
}

/**
 * Fallback for unknown paths inside a zone (`/app/*`, `/admin/*`). The target is absolute:
 * a relative `to="dashboard"` inside a splat route resolves against the unmatched rest of the
 * URL, so `/app/admin` became `/app/admin/dashboard`, `/app/admin/dashboard/dashboard`, ...
 * (BUG-041).
 */
export function ZoneFallback({ zone }: { zone: 'app' | 'admin' }) {
  return <Navigate to={`/${zone}/dashboard`} replace />
}
