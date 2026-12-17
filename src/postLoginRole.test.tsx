import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { apiClient, rawClient } from './api/client'
import { makeT } from './data/i18n'

// The real App with only the HTTP transport replaced.
const t = makeT('vi') // App default language

let role: 'ADMIN' | 'CUSTOMER' = 'CUSTOMER'

const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  const url = config.url ?? ''
  const list = url === '/api/notifications' || url.includes('chat')
  const auth = { token: 't', refreshToken: 'r', userId: 'u', email: 'a@b.co', fullName: 'A', role }
  const data = url.startsWith('/api/auth/') ? auth : list ? [] : null
  return {
    config,
    headers: {},
    status: 200,
    statusText: '',
    data: { success: true, message: '', data },
  }
}

const originalAdapters = [apiClient.defaults.adapter, rawClient.defaults.adapter]

function PathProbe() {
  return <output data-testid="path">{useLocation().pathname}</output>
}

const currentPath = () => screen.getByTestId('path').textContent

function open(entry: string | { pathname: string; search?: string; state?: unknown }) {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <App />
      <PathProbe />
    </MemoryRouter>,
  )
}

function submitLogin() {
  fireEvent.change(screen.getByLabelText(t('signin.lbl_email')), { target: { value: 'a@b.co' } })
  fireEvent.change(screen.getByLabelText(t('signin.lbl_password')), { target: { value: 'pw' } })
  fireEvent.click(screen.getByRole('button', { name: t('signin.submit') }))
}

const cases = [
  ['CUSTOMER', '/admin', '/app/dashboard'],
  ['CUSTOMER', '/admin/projects', '/app/dashboard'],
  ['CUSTOMER', '/app/admin', '/app/dashboard'],
  ['CUSTOMER', '/app/settings', '/app/settings'],
  ['ADMIN', '/admin/clients', '/admin/clients'],
] as const

describe('post-login landing (BUG-074)', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    apiClient.defaults.adapter = adapter
    rawClient.defaults.adapter = adapter
  })
  afterEach(() => {
    cleanup()
    ;[apiClient.defaults.adapter, rawClient.defaults.adapter] = originalAdapters
  })

  it.each(cases)('password login as %s remembering %s lands on %s', async (as, from, landing) => {
    role = as
    open({ pathname: '/login', state: { from: { pathname: from, search: '' } } })
    submitLogin()
    await waitFor(() => expect(currentPath()).toBe(landing))
    expect(screen.queryByText(t('accessDenied.title'))).toBeNull()
  })

  it.each(cases)('Google login as %s remembering %s lands on %s', async (as, from, landing) => {
    role = as
    sessionStorage.setItem('orivo_post_login', from)
    open({ pathname: '/auth/callback', search: '?code=abc' })
    await waitFor(() => expect(currentPath()).toBe(landing))
    expect(screen.queryByText(t('accessDenied.title'))).toBeNull()
  })

  it('a customer visiting /admin directly, then signing in, lands on the home', async () => {
    role = 'CUSTOMER'
    open('/admin')
    expect(currentPath()).toBe('/login')
    submitLogin()
    await waitFor(() => expect(currentPath()).toBe('/app/dashboard'))
  })
})
