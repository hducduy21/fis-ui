import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AxiosError, AxiosHeaders } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { authApi } from '../../api/auth'
import { loginThrottleOf } from '../../api/client'
import { AuthProvider } from '../../auth/AuthContext'
import { makeT } from '../../data/i18n'
import { ScreenSignIn } from './SignIn'

vi.mock('../../api/auth', () => ({ authApi: { login: vi.fn(), logout: vi.fn(), googleAuth: vi.fn() } }))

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

  it('429 without header shows the localized code message and form stays usable', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      httpError(429, { message: 'Too many failed login attempts. Try again later.', code: 'TOO_MANY_LOGIN_ATTEMPTS' }),
    )
    await submit()
    expect(await screen.findByText(makeT('en')('authErrors.code.TOO_MANY_LOGIN_ATTEMPTS'))).toBeTruthy()
    await waitFor(() => expect((screen.getByRole('button', { name: 'Sign in' }) as HTMLButtonElement).disabled).toBe(false))
  })

  it('401 INVALID_CREDENTIALS shows the localized message (BUG-056)', async () => {
    vi.mocked(authApi.login).mockRejectedValue(httpError(401, { message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' }))
    await submit('vi')
    expect(await screen.findByText('Email hoặc mật khẩu không đúng.')).toBeTruthy()
    expect(screen.queryByText('Invalid email or password')).toBeNull()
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

describe('sign-in banned/disabled account (BUG-043)', () => {
  afterEach(() => sessionStorage.clear())

  it('banned login shows only the localized message, not the raw backend text', async () => {
    vi.mocked(authApi.login).mockRejectedValue(httpError(403, { message: 'Account has been banned', code: 'ACCOUNT_BANNED' }))
    sessionStorage.setItem('orivo_session_expired', 'ACCOUNT_BANNED')
    await submit('vi')
    expect(await screen.findByText(makeT('vi')('signin.accountBanned'))).toBeTruthy()
    expect(screen.queryByText('Account has been banned')).toBeNull()
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(sessionStorage.getItem('orivo_session_expired')).toBeNull()
  })

  it('disabled login shows the localized disabled message', async () => {
    vi.mocked(authApi.login).mockRejectedValue(httpError(403, { message: 'Account is disabled', code: 'ACCOUNT_DISABLED' }))
    await submit()
    expect(await screen.findByText(makeT('en')('signin.accountDisabled'))).toBeTruthy()
    expect(screen.queryByText('Account is disabled')).toBeNull()
    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  it('other 403 shows the generic localized message, not the backend text (BUG-056)', async () => {
    vi.mocked(authApi.login).mockRejectedValue(httpError(403, { message: 'Forbidden here', code: 'FORBIDDEN_ACCESS' }))
    await submit('vi')
    expect(await screen.findByText(makeT('vi')('authErrors.generic'))).toBeTruthy()
    expect(screen.queryByText('Forbidden here')).toBeNull()
  })
})

describe('sign-in accessibility (BUG-068)', () => {
  it.each(['en', 'vi'] as const)('%s: inputs are labelled and the email field has focus on load', (lang) => {
    const t = makeT(lang)
    render(
      <MemoryRouter>
        <AuthProvider>
          <ScreenSignIn onSignIn={() => {}} t={t} lang={lang} setLang={() => {}} />
        </AuthProvider>
      </MemoryRouter>,
    )
    const email = screen.getByLabelText(t('signin.lbl_email'))
    const password = screen.getByLabelText(t('signin.lbl_password'))
    expect(email.getAttribute('type')).toBe('email')
    expect(password.getAttribute('type')).toBe('password')
    expect(document.activeElement).toBe(email)
  })
})

describe('sign-in consent (US-13)', () => {
  const renderSignIn = (googleError?: string, lang: 'en' | 'vi' = 'vi') =>
    render(
      <MemoryRouter>
        <AuthProvider>
          <ScreenSignIn onSignIn={() => {}} t={makeT(lang)} lang={lang} setLang={() => {}} googleError={googleError} />
        </AuthProvider>
      </MemoryRouter>,
    )

  it('does not block Google and stores the choice on click', () => {
    sessionStorage.clear()
    renderSignIn()
    const link = screen.getByRole('link', { name: new RegExp(makeT('vi')('signin.google')) })
    link.addEventListener('click', (e) => e.preventDefault())
    fireEvent.click(link)
    expect(sessionStorage.getItem('orivo.googleConsent')).toBe('0')
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(link)
    expect(sessionStorage.getItem('orivo.googleConsent')).toBe('1')
  })

  it('shows the localized refusal and highlights the checkbox', () => {
    renderSignIn('PRIVACY_POLICY_NOT_ACCEPTED', 'en')
    expect(screen.getByRole('alert').textContent).toBe(makeT('en')('authErrors.code.PRIVACY_POLICY_NOT_ACCEPTED'))
    expect(screen.getByRole('checkbox').getAttribute('aria-invalid')).toBe('true')
    fireEvent.click(screen.getByRole('checkbox'))
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
