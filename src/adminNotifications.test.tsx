import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { apiClient, rawClient } from './api/client'
import type { NotificationResponse } from './api/types'
import { setSession } from './auth/session'
import { makeT } from './data/i18n'

// The real App (route table, guards, shells) with only the HTTP transport replaced.
const t = makeT('vi') // App default language

const row: NotificationResponse = {
  id: 'n1',
  title: 'stored',
  body: 'stored',
  kind: 'GENERAL',
  type: 'ADMIN_PROJECT_CREATED',
  params: {},
  projectId: 'p1',
  projectName: 'Company website',
  projectCode: 'ORV-2026-0001',
  customerName: 'Nguyen Van A',
  read: false,
  createdAt: '2026-12-01T00:00:00Z',
}
const payment: NotificationResponse = {
  ...row,
  id: 'n2',
  kind: 'PAYMENT',
  type: 'ADMIN_PAYMENT_RECEIVED',
  params: { invoiceNumber: 'INV-1', amount: '10.00', currency: 'USD' },
}

let requests: string[] = []

const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  const url = config.url ?? ''
  requests.push(url)
  let data: unknown = null
  if (url === '/api/notifications') data = [row, payment]
  else if (url === '/api/notifications/unread-count') data = { count: 120 }
  else if (url.includes('chat') || url.includes('invoices')) data = []
  return {
    config,
    headers: {},
    statusText: '',
    status: 200,
    data: { success: true, message: '', data },
  }
}

const originalAdapters = [apiClient.defaults.adapter, rawClient.defaults.adapter]

function signIn(role: 'ADMIN' | 'CUSTOMER') {
  setSession({ token: 't', refreshToken: 'r', userId: 'u', email: 'a@b.co', fullName: 'A', role })
}

function PathProbe() {
  return <output data-testid="path">{useLocation().pathname}</output>
}

function open() {
  render(
    <MemoryRouter initialEntries={['/admin/notifications']}>
      <App />
      <PathProbe />
    </MemoryRouter>,
  )
}

const path = () => screen.getByTestId('path').textContent

describe('admin notifications (US-49)', () => {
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
    signIn('CUSTOMER')
    open()
    expect(await screen.findByRole('heading', { name: t('accessDenied.title') })).toBeTruthy()
    expect(requests).toEqual([])
  })

  it('shows badge, customer and project code, and opens the admin project', async () => {
    signIn('ADMIN')
    open()
    const link = await screen.findByRole('button', {
      name: new RegExp(t('notif.type.ADMIN_PROJECT_CREATED.title')),
    })
    expect(link.textContent).toContain('Nguyen Van A')
    expect(link.textContent).toContain('ORV-2026-0001 · Company website')
    expect(await screen.findByText('99+')).toBeTruthy()
    fireEvent.click(link)
    expect(path()).toBe('/admin/projects/p1')
  })

  it('still shows a project code issued before the rebrand', async () => {
    signIn('ADMIN')
    row.projectCode = 'FIS-2026-0001' // legacy codes keep the old prefix
    open()
    expect(await screen.findByText(/FIS-2026-0001/)).toBeTruthy()
    row.projectCode = 'ORV-2026-0001'
  })

  it('opens admin payments from a payment row', async () => {
    signIn('ADMIN')
    open()
    fireEvent.click(await screen.findByRole('button', { name: /INV-1/ }))
    expect(path()).toBe('/admin/payments')
  })
})
