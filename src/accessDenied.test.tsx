import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { apiClient, rawClient } from './api/client'
import { getSession, setSession } from './auth/session'
import { makeT } from './data/i18n'

// The real App (route table, guards, shells) with only the HTTP transport replaced.
const vi_ = makeT('vi') // App default language

let requests: string[] = []
let denial: { status: number; code: string } = { status: 403, code: 'FORBIDDEN_ACCESS' }

/** Project endpoints are denied; everything else answers with an empty success. */
const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  const url = config.url ?? ''
  requests.push(url)
  const response = { config, headers: {}, statusText: '' }
  if (url.startsWith('/api/projects/')) {
    throw new AxiosError('denied', 'ERR', config, null, {
      ...response,
      status: denial.status,
      data: { success: false, message: 'Access denied', code: denial.code },
    })
  }
  const list = url === '/api/notifications' || url.includes('chat')
  return { ...response, status: 200, data: { success: true, message: '', data: list ? [] : null } }
}

const originalAdapters = [apiClient.defaults.adapter, rawClient.defaults.adapter]

function signIn(role: 'ADMIN' | 'CUSTOMER') {
  setSession({ token: 't', refreshToken: 'r', userId: 'u', email: 'a@b.co', fullName: 'A', role })
}

function PathProbe() {
  return <output data-testid="path">{useLocation().pathname}</output>
}

const currentPath = () => screen.getByTestId('path').textContent

function open(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
      <PathProbe />
    </MemoryRouter>,
  )
}

const deniedHeading = () => screen.findByRole('heading', { name: vi_('accessDenied.title') })
const homeLink = () => screen.getByRole('link', { name: vi_('accessDenied.home') })

describe('access-denied page (TC-US11-029)', () => {
  beforeEach(() => {
    requests = []
    denial = { status: 403, code: 'FORBIDDEN_ACCESS' }
    localStorage.clear()
    sessionStorage.clear()
    apiClient.defaults.adapter = adapter
    rawClient.defaults.adapter = adapter
  })
  afterEach(() => {
    cleanup()
    ;[apiClient.defaults.adapter, rawClient.defaults.adapter] = originalAdapters
  })

  it('has its own text in both languages', () => {
    for (const key of ['accessDenied.title', 'accessDenied.body', 'accessDenied.home']) {
      expect(makeT('en')(key)).not.toBe(key)
      expect(vi_(key)).not.toBe(makeT('en')(key))
    }
  })

  it.each(['/app/admin', '/app/admin/projects', '/admin', '/admin/projects/p1'])(
    'blocks a customer on %s without any API call',
    async (url) => {
      signIn('CUSTOMER')
      open(url)
      expect(await deniedHeading()).toBeTruthy()
      expect(homeLink().getAttribute('href')).toBe('/app')
      expect(currentPath()).toBe(url)
      await new Promise((r) => setTimeout(r, 0))
      expect(requests).toEqual([])
    },
  )

  it('still sends an anonymous user to sign-in', () => {
    open('/app/admin')
    expect(currentPath()).toBe('/login')
    expect(screen.queryByText(vi_('accessDenied.title'))).toBeNull()
  })

  it('keeps redirecting an admin from /app/admin to the dashboard', () => {
    signIn('ADMIN')
    open('/app/admin')
    expect(currentPath()).toBe('/app/dashboard')
  })

  it.each([
    ['/app/projects/other', 403, 'FORBIDDEN_ACCESS', 'CUSTOMER'],
    ['/app/projects/missing', 404, 'RESOURCE_NOT_FOUND', 'CUSTOMER'],
    ['/app/projects/not-a-uuid', 400, 'INVALID_REQUEST_PARAMETER', 'CUSTOMER'],
    ['/app/projects/other/contract', 403, 'FORBIDDEN_ACCESS', 'CUSTOMER'],
    ['/admin/projects/missing', 404, 'PROJECT_NOT_FOUND', 'ADMIN'],
    ['/admin/projects/missing/contract', 404, 'PROJECT_NOT_FOUND', 'ADMIN'],
  ] as const)('shows the page on %s (%d %s), session kept', async (url, status, code, role) => {
    denial = { status, code }
    signIn(role)
    open(url)
    expect(await deniedHeading()).toBeTruthy()
    expect(homeLink().getAttribute('href')).toBe(role === 'ADMIN' ? '/admin' : '/app')
    expect(currentPath()).toBe(url)
    expect(getSession()?.refreshToken).toBe('r')
    expect(requests).not.toContain('/api/auth/refresh')
  })

  it('leaves banned-account handling unchanged', async () => {
    denial = { status: 403, code: 'ACCOUNT_BANNED' }
    signIn('CUSTOMER')
    open('/app/projects/p1')
    expect(await screen.findByText(vi_('signin.accountBanned'))).toBeTruthy()
    expect(currentPath()).toBe('/login')
    expect(screen.queryByText(vi_('accessDenied.title'))).toBeNull()
    expect(getSession()).toBeNull()
  })

  it('does not treat a server error as access denied', async () => {
    denial = { status: 500, code: 'INTERNAL_ERROR' }
    signIn('CUSTOMER')
    open('/app/projects/p1/contract')
    expect(await screen.findByText(vi_('contractView.projectError'))).toBeTruthy()
    expect(screen.queryByText(vi_('accessDenied.title'))).toBeNull()
  })
})
