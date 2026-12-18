import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notificationsApi } from '../../api/notifications'
import type { NotificationResponse } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenNotifications } from './Notifications'

vi.mock('../../api/notifications', () => ({
  notificationsApi: { list: vi.fn(), markRead: vi.fn(), markAllRead: vi.fn() },
}))

const base: NotificationResponse = {
  id: 'n1',
  title: 'Contract ready',
  body: 'body',
  kind: 'GENERAL',
  projectName: 'P',
  projectId: 'p1',
  read: false,
  createdAt: '2026-12-01T00:00:00Z',
}

async function setup(over: Partial<NotificationResponse> = {}) {
  vi.mocked(notificationsApi.list).mockResolvedValue({
    success: true,
    message: '',
    data: [{ ...base, ...over }],
  })
  render(
    <MemoryRouter initialEntries={['/app/notifications']}>
      <Routes>
        <Route path="/app/notifications" element={<ScreenNotifications t={makeT('en')} />} />
        <Route path="/app/projects/:id" element={<div>project detail</div>} />
        <Route path="/app/payments" element={<div>payments page</div>} />
      </Routes>
    </MemoryRouter>,
  )
  return screen.findByText('Contract ready')
}

describe('ScreenNotifications click', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(notificationsApi.markRead).mockResolvedValue({
      success: true,
      message: '',
      data: null,
    })
  })
  afterEach(cleanup)

  it('marks read and navigates to the project', async () => {
    fireEvent.click(await setup())
    expect(notificationsApi.markRead).toHaveBeenCalledWith('n1')
    expect(screen.getByText('project detail')).toBeTruthy()
  })

  it('navigates from a read notification without marking again', async () => {
    fireEvent.click(await setup({ read: true }))
    expect(notificationsApi.markRead).not.toHaveBeenCalled()
    expect(screen.getByText('project detail')).toBeTruthy()
  })

  it('supports keyboard activation', async () => {
    await setup()
    // A native button: the browser turns Enter and Space into a click.
    const row = screen.getByRole('button', { name: /Contract ready/ })
    expect(row.tagName).toBe('BUTTON')
  })

  it('only marks read when projectId is null', async () => {
    fireEvent.click(await setup({ projectId: null }))
    expect(notificationsApi.markRead).toHaveBeenCalledWith('n1')
    expect(screen.queryByText('project detail')).toBeNull()
  })

  it('shows an error when marking read fails', async () => {
    vi.mocked(notificationsApi.markRead).mockRejectedValue(new Error('x'))
    fireEvent.click(await setup({ projectId: null }))
    expect(await screen.findByRole('alert')).toBeTruthy()
  })

  it('opens payments for a payment row, with text in the UI language', async () => {
    vi.mocked(notificationsApi.list).mockResolvedValue({
      success: true,
      message: '',
      data: [
        {
          ...base,
          type: 'PAYMENT_RECEIVED',
          kind: 'PAYMENT',
          params: { invoiceNumber: 'INV-1', amount: '10.00', currency: 'USD' },
        },
      ],
    })
    render(
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<ScreenNotifications t={makeT('en')} />} />
          <Route path="/app/payments" element={<div>payments page</div>} />
        </Routes>
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByRole('button', { name: /Payment received/ }))
    expect(screen.getByText('payments page')).toBeTruthy()
  })
})

describe('ScreenNotifications empty state (US-91)', () => {
  it('shows the empty state with the create-project action', async () => {
    vi.mocked(notificationsApi.list).mockResolvedValue({ success: true, message: '', data: [] })
    const t = makeT('en')
    render(
      <MemoryRouter initialEntries={['/app/notifications']}>
        <Routes>
          <Route path="/app/notifications" element={<ScreenNotifications t={t} />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(await screen.findByText(t('emptyStates.notificationsTitle'))).toBeTruthy()
    expect(
      screen.getByRole('link', { name: t('emptyStates.createProject') }).getAttribute('href'),
    ).toBe('/app/projects/new')
  })
})
