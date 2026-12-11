import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import type { ReactNode } from 'react'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const location = useLocation()
  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return <>{children}</>
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const location = useLocation()
  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  if (session.role !== 'ADMIN') {
    return <Navigate to="/app" replace />
  }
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
