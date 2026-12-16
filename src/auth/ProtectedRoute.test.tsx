import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AdminRoute, ProtectedRoute, ZoneFallback } from './ProtectedRoute'
import { fromLocationState, zoneHome } from './postLogin'
import { makeT } from '../data/i18n'

const auth = vi.hoisted(() => ({ session: null as { token: string; refreshToken: string; role: string } | null }))
vi.mock('./AuthContext', () => ({ useAuth: () => ({ session: auth.session }) }))
// The guard also re-reads the storage (TC-US48-027); here it holds the same session.
vi.mock('./session', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./session')>()),
  getSession: () => auth.session,
}))

function LoginProbe() {
  const loc = useLocation()
  return <div>login:{String(fromLocationState(loc.state))}</div>
}

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/login" element={<LoginProbe />} />
        <Route path="/app/payos/success" element={<ProtectedRoute><div>payos-success</div></ProtectedRoute>} />
        <Route path="/app/payos/cancel" element={<ProtectedRoute><div>payos-cancel</div></ProtectedRoute>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PayOS route guard', () => {
  beforeEach(() => { auth.session = null })

  it('redirects anonymous users to /login keeping path and query', () => {
    renderAt('/app/payos/success?orderCode=123&status=PAID')
    expect(screen.getByText('login:/app/payos/success?orderCode=123&status=PAID')).toBeTruthy()
  })

  it('redirects anonymous cancel page too', () => {
    renderAt('/app/payos/cancel?orderCode=5')
    expect(screen.getByText('login:/app/payos/cancel?orderCode=5')).toBeTruthy()
  })

  it('renders the page for a customer session', () => {
    auth.session = { token: 't', refreshToken: 'r', role: 'CUSTOMER' }
    renderAt('/app/payos/success?orderCode=1')
    expect(screen.getByText('payos-success')).toBeTruthy()
  })

  it('renders the page for an ADMIN session like other /app/* routes', () => {
    auth.session = { token: 't', refreshToken: 'r', role: 'ADMIN' }
    renderAt('/app/payos/cancel')
    expect(screen.getByText('payos-cancel')).toBeTruthy()
  })

  it('after login, from wins over zone home; external from is ignored', () => {
    const from = fromLocationState({ from: { pathname: '/app/payos/success', search: '?orderCode=7' } })
    expect(from ?? zoneHome('CUSTOMER')).toBe('/app/payos/success?orderCode=7')
    const bad = fromLocationState({ from: { pathname: '//evil.com', search: '' } })
    expect(bad ?? zoneHome('CUSTOMER')).toBe('/app')
  })
})

function PathProbe({ label }: { label: string }) {
  const loc = useLocation()
  return <div>{label}:{loc.pathname}</div>
}

/** Mirrors the App.tsx zone layout: a splat route per zone with nested Routes inside. */
function renderZones(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/login" element={<LoginProbe />} />
        <Route
          path="/app/*"
          element={
            <ProtectedRoute>
              <Routes>
                <Route index element={<ZoneFallback zone="app" />} />
                <Route path="dashboard" element={<PathProbe label="app-dashboard" />} />
                <Route path="projects" element={<PathProbe label="app-projects" />} />
                <Route path="*" element={<ZoneFallback zone="app" />} />
              </Routes>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <AdminRoute t={makeT('en')}>
              <Routes>
                <Route index element={<ZoneFallback zone="admin" />} />
                <Route path="dashboard" element={<PathProbe label="admin-dashboard" />} />
                <Route path="*" element={<ZoneFallback zone="admin" />} />
              </Routes>
            </AdminRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

describe('zone fallback and admin guard (BUG-041)', () => {
  beforeEach(() => { auth.session = { token: 't', refreshToken: 'r', role: 'CUSTOMER' } })
  afterEach(cleanup)

  it('unknown /app path lands once on /app/dashboard (no growing URL)', () => {
    renderZones('/app/nope')
    expect(screen.getByText('app-dashboard:/app/dashboard')).toBeTruthy()
  })

  it('unknown nested /app paths go to /app/dashboard', () => {
    renderZones('/app/admin/dashboard/dashboard')
    expect(screen.getByText('app-dashboard:/app/dashboard')).toBeTruthy()
  })

  it('/app index goes to /app/dashboard; known routes render', () => {
    renderZones('/app')
    expect(screen.getByText('app-dashboard:/app/dashboard')).toBeTruthy()
  })

  it('customer opening /admin gets the access-denied page, not a redirect', () => {
    renderZones('/admin')
    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeTruthy()
    expect(screen.queryByText(/dashboard:/)).toBeNull()
  })

  it('admin unknown path goes to /admin/dashboard', () => {
    auth.session = { token: 't', refreshToken: 'r', role: 'ADMIN' }
    renderZones('/admin/nope/deeper')
    expect(screen.getByText('admin-dashboard:/admin/dashboard')).toBeTruthy()
  })

  it('anonymous user on /app/admin goes to /login with from', () => {
    auth.session = null
    renderZones('/app/admin')
    expect(screen.getByText('login:/app/admin')).toBeTruthy()
  })
})
