import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { CustomerRoute } from './ProtectedRoute'
import { makeT } from '../data/i18n'

const auth = vi.hoisted(() => ({
  session: null as { token: string; refreshToken: string; role: string } | null,
}))
vi.mock('./AuthContext', () => ({ useAuth: () => ({ session: auth.session }) }))
vi.mock('./session', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./session')>()),
  getSession: () => auth.session,
}))

function renderAt(url: string) {
  const t = makeT('vi')
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/login" element={<div>login</div>} />
        <Route path="/app/*" element={<CustomerRoute t={t}><div>customer-shell</div></CustomerRoute>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('CustomerRoute (BUG-102)', () => {
  beforeEach(() => {
    auth.session = null
  })

  it('shows the access-denied page, not the shell, to an ADMIN at /app/dashboard', () => {
    auth.session = { token: 't', refreshToken: 'r', role: 'ADMIN' }
    renderAt('/app/dashboard')
    expect(screen.queryByText('customer-shell')).toBeNull()
    expect(screen.getByRole('heading', { name: makeT('vi')('accessDenied.title') })).toBeTruthy()
  })

  it('renders the shell for a customer', () => {
    auth.session = { token: 't', refreshToken: 'r', role: 'CUSTOMER' }
    renderAt('/app/projects')
    expect(screen.getByText('customer-shell')).toBeTruthy()
  })

  it('redirects anonymous users to /login', () => {
    renderAt('/app/payments')
    expect(screen.getByText('login')).toBeTruthy()
  })
})
