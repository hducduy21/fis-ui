import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AxiosError, AxiosHeaders } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { authApi } from '../../api/auth'
import { loginThrottleOf } from '../../api/client'
import { AuthProvider } from '../../auth/AuthContext'
import { makeT } from '../../data/i18n'
import { ScreenSignIn } from './SignIn'

vi.mock('../../api/auth', () => ({ authApi: { login: vi.fn(), logout: vi.fn() } }))

function httpError(status: number, data: unknown, headers: Record<string, string> = {}) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('fail', String(status), config, null, {
    status,
    statusText: '',
    data,
    headers,
    config,
  })
}

async function submit(lang: 'en' | 'vi' = 'en') {
  render(
    <MemoryRouter>
      <AuthProvider>
        <ScreenSignIn onSignIn={() => {}} t={makeT(lang)} lang={lang} setLang={() => {}} />
      </AuthProvider>
    </MemoryRouter>,
  )
  fireEvent.change(screen.getByPlaceholderText(makeT(lang)('signin.ph_email')), { target: { value: 'a@b.co' } })
  fireEvent.change(screen.getByPlaceholderText(makeT(lang)('signin.ph_password')), { target: { value: 'pw' } })
  fireEvent.click(screen.getByRole('button', { name: makeT(lang)('signin.submit') }))
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('sign-in throttle (US-7)', () => {
  it('429 with Retry-After shows rounded-up minutes', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      httpError(429, { message: 'Too many failed login attempts. Try again later.', code: 'TOO_MANY_LOGIN_ATTEMPTS' }, { 'retry-after': '61' }),
    )
    await submit()
    expect(await screen.findByText('Too many failed attempts. Try again in 2 minutes.')).toBeTruthy()
  })

  it('shows the Vietnamese message', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      httpError(429, { code: 'TOO_MANY_LOGIN_ATTEMPTS' }, { 'retry-after': '900' }),
    )
    await submit('vi')
    expect(await screen.findByText(/thử lại sau 15 phút/)).toBeTruthy()
  })

  it('429 without header falls back to the backend message and form stays usable', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      httpError(429, { message: 'Too many failed login attempts. Try again later.', code: 'TOO_MANY_LOGIN_ATTEMPTS' }),
    )
    await submit()
    expect(await screen.findByText('Too many failed login attempts. Try again later.')).toBeTruthy()
    await waitFor(() => expect((screen.getByRole('button', { name: 'Sign in' }) as HTMLButtonElement).disabled).toBe(false))
  })

  it('401 is unchanged', async () => {
    vi.mocked(authApi.login).mockRejectedValue(httpError(401, { message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' }))
    await submit()
    expect(await screen.findByText('Invalid email or password')).toBeTruthy()
  })
})

describe('loginThrottleOf', () => {
  it('ignores non-throttle errors', () => {
    expect(loginThrottleOf(httpError(429, { code: 'OTHER' }, { 'retry-after': '5' }))).toBeUndefined()
    expect(loginThrottleOf(httpError(401, {}))).toBeUndefined()
    expect(loginThrottleOf(new Error('x'))).toBeUndefined()
  })
  it('rejects invalid header values', () => {
    expect(loginThrottleOf(httpError(429, { code: 'TOO_MANY_LOGIN_ATTEMPTS' }, { 'retry-after': 'abc' }))).toEqual({ minutes: null })
  })
})
