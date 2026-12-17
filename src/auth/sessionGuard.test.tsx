import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './AuthContext'
import { AdminRoute, ProtectedRoute } from './ProtectedRoute'
import { fromLocationState } from './postLogin'
import { makeT } from '../data/i18n'
import { getSession, hasUsableAccessToken, isJwtExpired } from './session'

const client = vi.hoisted(() => ({ refresh: vi.fn<() => Promise<string | null>>() }))
vi.mock('../api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/client')>()
  return { ...actual, refreshAccessToken: client.refresh }
})

function jwt(payload: Record<string, unknown>): string {
  const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '')
  return `${b64({ alg: 'HS256' })}.${b64(payload)}.sig`
}
const future = () => Math.floor(Date.now() / 1000) + 3600
const past = () => Math.floor(Date.now() / 1000) - 60

function LoginProbe() {
  const loc = useLocation()
  return <div>login:{String(fromLocationState(loc.state))}</div>
}

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginProbe />} />
          <Route
            path="/app/payos/success"
            element={
              <ProtectedRoute>
                <div>payos-success</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/*"
            element={
              <ProtectedRoute>
                <div>app-shell</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <AdminRoute t={makeT('en')}>
                <div>admin-shell</div>
              </AdminRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

function store(value: unknown) {
  localStorage.setItem('orivo_session', typeof value === 'string' ? value : JSON.stringify(value))
}

describe('route guard with a real stored session (BUG-066)', () => {
  beforeEach(() => {
    localStorage.clear()
    client.refresh.mockReset()
  })
  afterEach(cleanup)

  it.each([
    ['/app/payos/success?orderCode=123456', 'login:/app/payos/success?orderCode=123456'],
    ['/app', 'login:/app'],
    ['/admin', 'login:/admin'],
  ])('tokenless {"role":"ADMIN"} does not pass the guard at %s', (url, expected) => {
    store({ role: 'ADMIN' })
    renderAt(url)
    expect(screen.getByText(expected)).toBeTruthy()
    expect(screen.queryByText(/payos-success|app-shell|admin-shell/)).toBeNull()
    expect(localStorage.getItem('orivo_session')).toBeNull()
    expect(client.refresh).not.toHaveBeenCalled()
  })

  it('non-JSON stored value redirects and is cleared', () => {
    store('not json')
    renderAt('/app')
    expect(screen.getByText('login:/app')).toBeTruthy()
    expect(localStorage.getItem('orivo_session')).toBeNull()
  })

  it('renders with a usable access token, without refreshing', () => {
    store({ token: jwt({ exp: future() }), refreshToken: 'r', role: 'ADMIN' })
    renderAt('/admin')
    expect(screen.getByText('admin-shell')).toBeTruthy()
    expect(client.refresh).not.toHaveBeenCalled()
  })

  it('missing access token: refreshes first, then renders on success', async () => {
    store({ refreshToken: 'r', role: 'CUSTOMER' })
    client.refresh.mockResolvedValue('new-token')
    renderAt('/app/payos/success?orderCode=1')
    expect(screen.queryByText('payos-success')).toBeNull()
    expect(await screen.findByText('payos-success')).toBeTruthy()
    expect(client.refresh).toHaveBeenCalled()
  })

  it('expired access token and refused refresh: redirects to /login once, keeping from', async () => {
    store({ token: jwt({ exp: past() }), refreshToken: 'r', role: 'CUSTOMER' })
    client.refresh.mockResolvedValue(null)
    renderAt('/app/payos/success?orderCode=9')
    expect(await screen.findByText('login:/app/payos/success?orderCode=9')).toBeTruthy()
    expect(screen.queryByText('payos-success')).toBeNull()
  })
})

describe('session helpers', () => {
  beforeEach(() => localStorage.clear())

  it('getSession rejects a stored value without refresh token', () => {
    store({ role: 'ADMIN', token: 'x' })
    expect(getSession()).toBeNull()
    store({ role: 'ADMIN', token: 'x', refreshToken: 'r' })
    expect(getSession()).toMatchObject({ refreshToken: 'r' })
  })

  it('isJwtExpired / hasUsableAccessToken', () => {
    expect(isJwtExpired(jwt({ exp: past() }))).toBe(true)
    expect(isJwtExpired(jwt({ exp: future() }))).toBe(false)
    expect(isJwtExpired('opaque')).toBeNull()
    const base = {
      refreshToken: 'r',
      userId: '',
      email: '',
      fullName: '',
      role: 'CUSTOMER' as const,
    }
    expect(hasUsableAccessToken({ ...base, token: '' })).toBe(false)
    expect(hasUsableAccessToken({ ...base, token: jwt({ exp: past() }) })).toBe(false)
    expect(hasUsableAccessToken({ ...base, token: 'opaque' })).toBe(true)
  })
})

describe('session removed while signed in (TC-US48-027)', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    client.refresh.mockReset()
  })
  afterEach(cleanup)

  it.each([
    ['app', 'CUSTOMER'],
    ['admin', 'ADMIN'],
  ])('a click in /%s goes to /login without mounting the target', async (zone, role) => {
    store({ token: jwt({ exp: future() }), refreshToken: 'r', role })
    const mounted = vi.fn()
    function Target() {
      mounted()
      return <div>detail</div>
    }
    const shell = (
      <Routes>
        <Route path="projects" element={<Link to={`/${zone}/projects/p1`}>row</Link>} />
        <Route path="projects/:id" element={<Target />} />
      </Routes>
    )
    render(
      <MemoryRouter initialEntries={[`/${zone}/projects`]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginProbe />} />
            <Route path="/app/*" element={<ProtectedRoute>{shell}</ProtectedRoute>} />
            <Route path="/admin/*" element={<AdminRoute t={makeT('en')}>{shell}</AdminRoute>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    )
    localStorage.removeItem('orivo_session')
    fireEvent.click(screen.getByRole('link', { name: 'row' }))

    expect(await screen.findByText(`login:/${zone}/projects/p1`)).toBeTruthy()
    expect(mounted).not.toHaveBeenCalled()
    expect(sessionStorage.getItem('orivo_session_expired')).toBe('1')
  })
})
