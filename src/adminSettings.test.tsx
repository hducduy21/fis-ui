import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { apiClient, rawClient } from './api/client'
import { setSession } from './auth/session'
import { makeT } from './data/i18n'

// The real App (route table, guards, shells) with only the HTTP transport replaced.
const t = makeT('vi') // App default language
const URL_PREFS = '/api/users/me/notification-preferences'

const prefs = {
  stageChanges: true,
  stageChangesEmail: true,
  paymentReceipts: true,
  paymentReceiptsEmail: true,
  teamMessages: true,
  productUpdates: false,
  productUpdatesEmail: false,
  emailLanguage: 'vi',
}

let requests: InternalAxiosRequestConfig[] = []

const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  const url = config.url ?? ''
  requests.push(config)
  let data: unknown = null
  if (url === URL_PREFS) data = config.method === 'put' ? JSON.parse(config.data) : prefs
  else if (url === '/api/users/me') data = { id: 'u', email: 'admin@orivo.vn', fullName: 'A' }
  else if (url.includes('chat') || url === '/api/notifications') data = []
  return {
    config,
    headers: {},
    statusText: '',
    status: 200,
    data: { success: true, message: '', data },
  }
}

const originalAdapters = [apiClient.defaults.adapter, rawClient.defaults.adapter]

function open(role: 'ADMIN' | 'CUSTOMER') {
  setSession({ token: 't', refreshToken: 'r', userId: 'u', email: 'a@b.co', fullName: 'A', role })
  render(
    <MemoryRouter initialEntries={['/admin/settings']}>
      <App />
    </MemoryRouter>,
  )
}

describe('admin settings (US-50)', () => {
  beforeEach(() => {
    requests = []
    localStorage.clear()
    apiClient.defaults.adapter = adapter
    rawClient.defaults.adapter = adapter
  })
  afterEach(() => {
    cleanup()
    ;[apiClient.defaults.adapter, rawClient.defaults.adapter] = originalAdapters
  })

  it('denies a customer without any API call', async () => {
    open('CUSTOMER')
    expect(await screen.findByRole('heading', { name: t('accessDenied.title') })).toBeTruthy()
    expect(requests).toEqual([])
  })

  it('renders the section with the nav item and saves the own preferences', async () => {
    open('ADMIN')
    expect(screen.getByRole('button', { name: t('admin.nav.settings') })).toBeTruthy()
    expect(await screen.findByText(t('set.pref.progress.dAdmin'))).toBeTruthy()
    expect(await screen.findByText(/admin@orivo\.vn\./)).toBeTruthy()
    const select = screen.getByLabelText(t('set.pref.language')) as HTMLSelectElement
    await waitFor(() => expect(select.disabled).toBe(false))
    fireEvent.change(select, { target: { value: 'en' } })
    fireEvent.click(screen.getByRole('button', { name: t('set.savePrefs') }))
    expect(await screen.findByText(t('common.saved'))).toBeTruthy()
    const put = requests.find((r) => r.method === 'put')
    expect(put?.url).toBe(URL_PREFS)
    expect(JSON.parse(put?.data)).toEqual({ ...prefs, emailLanguage: 'en' })
    // The UI language stays Vietnamese.
    expect(screen.getByRole('button', { name: t('set.savePrefs') })).toBeTruthy()
  })
})
