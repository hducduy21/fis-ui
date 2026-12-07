import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { fromLocationState, zoneHome } from './postLogin'

const auth = vi.hoisted(() => ({ session: null as { role: string } | null }))
vi.mock('./AuthContext', () => ({ useAuth: () => ({ session: auth.session }) }))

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
    auth.session = { role: 'CUSTOMER' }
    renderAt('/app/payos/success?orderCode=1')
    expect(screen.getByText('payos-success')).toBeTruthy()
  })

  it('renders the page for an ADMIN session like other /app/* routes', () => {
    auth.session = { role: 'ADMIN' }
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
