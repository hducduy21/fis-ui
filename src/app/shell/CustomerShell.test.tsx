import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeT } from '../../data/i18n'
import { ChatWidgetProvider } from '../../components/ChatWidgetContext'
import { CustomerRail } from './CustomerRail'
import { CustomerHeader } from './CustomerHeader'
import type { NotificationResponse } from '../../api/types'

const t = makeT('vi')

const h = vi.hoisted(() => ({ list: vi.fn(), markRead: vi.fn() }))
vi.mock('../../api/notifications', () => ({
  notificationsApi: {
    list: h.list,
    markRead: h.markRead,
    markAllRead: vi.fn(),
    unreadCount: vi.fn(async () => ({ count: 0 })),
  },
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

function Where() {
  const l = useLocation()
  return <div data-testid="where">{l.pathname}</div>
}

function renderRail(path: string, unread: number, onSignOut = vi.fn()) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <CustomerRail t={t} unread={unread} userName="An Nguyen" avatarSrc={null} onNewProject={vi.fn()} onSignOut={onSignOut} />
      <Where />
    </MemoryRouter>,
  )
  return onSignOut
}

describe('CustomerRail', () => {
  it('marks the current section with aria-current', () => {
    renderRail('/app/projects/abc', 0)
    expect(screen.getByRole('link', { name: /Dự án/ }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: /Tổng quan/ }).getAttribute('aria-current')).toBeNull()
    expect(screen.getByRole('button', { name: /Dự án mới/ })).toBeTruthy()
  })

  it('shows no badge at 0, the count up to 99 and 99+ above', () => {
    renderRail('/app/dashboard', 0)
    expect(screen.queryByTestId('rail-unread-badge')).toBeNull()
    cleanup()
    renderRail('/app/dashboard', 99)
    expect(screen.getByTestId('rail-unread-badge').textContent).toContain('99')
    expect(screen.getByTestId('rail-unread-badge').textContent).not.toContain('99+')
    cleanup()
    renderRail('/app/dashboard', 100)
    expect(screen.getByTestId('rail-unread-badge').textContent).toContain('99+')
  })

  it('navigates and signs out', () => {
    const out = renderRail('/app/dashboard', 0)
    fireEvent.click(screen.getByRole('link', { name: /Thanh toán/ }))
    expect(screen.getByTestId('where').textContent).toBe('/app/payments')
    fireEvent.click(screen.getByRole('button', { name: t('set.sign_out') }))
    expect(out).toHaveBeenCalled()
  })
})

const note: NotificationResponse = {
  id: 'n1',
  title: 'Invoice ready',
  body: 'Pay it',
  kind: 'PAYMENT',
  type: 'INVOICE_CREATED',
  projectName: null,
  projectId: 'p1',
  read: false,
  createdAt: new Date().toISOString(),
}
const ok = <T,>(data: T) => ({ success: true, message: '', data })

function renderHeader(unread = 1) {
  render(
    <MemoryRouter initialEntries={['/app/dashboard']}>
      <ChatWidgetProvider>
        <CustomerHeader t={t} title="Tổng quan" breadcrumbs={['Dự án', 'Alpha']} unread={unread} onNotificationsChange={vi.fn()} />
        <Routes>
          <Route path="*" element={<Where />} />
        </Routes>
      </ChatWidgetProvider>
    </MemoryRouter>,
  )
}

describe('CustomerHeader', () => {
  it('BUG-129: the first breadcrumb link is a 44 px target', () => {
    renderHeader()
    expect(screen.getByRole('link', { name: 'Dự án' }).className).toContain('min-h-11')
  })

  it('shows breadcrumb, unread dot and no search control', () => {
    renderHeader()
    expect(screen.getByRole('navigation', { name: t('shell.breadcrumb') })).toBeTruthy()
    expect(screen.getByText('Alpha').getAttribute('aria-current')).toBe('page')
    expect(screen.getByTestId('bell-dot')).toBeTruthy()
    expect(screen.queryByPlaceholderText(/Tìm/)).toBeNull()
  })

  it('switches language via the header button', () => {
    const setLang = vi.fn()
    render(
      <MemoryRouter initialEntries={['/app/dashboard']}>
        <ChatWidgetProvider>
          <CustomerHeader t={t} title="Tổng quan" unread={0} onNotificationsChange={vi.fn()} lang="vi" setLang={setLang} />
        </ChatWidgetProvider>
      </MemoryRouter>,
    )
    const button = screen.getByRole('button', { name: /Đổi ngôn ngữ/ })
    // WCAG 2.5.3 (BUG-136): the accessible name starts with the visible text.
    expect((button.getAttribute('aria-label') ?? '').startsWith(button.textContent ?? '')).toBe(true)
    fireEvent.click(button)
    expect(setLang).toHaveBeenCalledWith('en')
  })

  it('toggles dark mode via the header button', () => {
    const setDark = vi.fn()
    render(
      <MemoryRouter initialEntries={['/app/dashboard']}>
        <ChatWidgetProvider>
          <CustomerHeader t={t} title="Tổng quan" unread={0} onNotificationsChange={vi.fn()} dark={false} setDark={setDark} />
        </ChatWidgetProvider>
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('button', { name: t('shell.themeDark') }))
    expect(setDark).toHaveBeenCalledWith(true)
  })

  it('hides the dot without unread', () => {
    renderHeader(0)
    expect(screen.queryByTestId('bell-dot')).toBeNull()
  })

  it('opens the bell popover, links to the target and closes', async () => {
    h.list.mockResolvedValue(ok([note]))
    h.markRead.mockResolvedValue(undefined)
    renderHeader()
    const bell = screen.getByRole('button', { name: t('nav.notifications') })
    fireEvent.click(bell)
    expect(bell.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click((await within(screen.getByRole('dialog')).findAllByRole('button'))[0])
    await waitFor(() => expect(screen.getByTestId('where').textContent).toBe('/app/payments'))
    expect(h.markRead).toHaveBeenCalledWith('n1')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('closes on Escape and on outside click, and links to all notifications', async () => {
    h.list.mockResolvedValue(ok([]))
    renderHeader()
    const bell = screen.getByRole('button', { name: t('nav.notifications') })
    fireEvent.click(bell)
    expect(await screen.findByText(t('shell.bellEmpty'))).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(bell)
    fireEvent.mouseDown(document.body)
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(bell)
    fireEvent.click(await screen.findByRole('link', { name: t('common.viewAll') }))
    expect(screen.getByTestId('where').textContent).toBe('/app/notifications')
  })

  it('toggles the chat through the widget context', () => {
    renderHeader()
    const chat = screen.getByRole('button', { name: t('shell.chat') })
    expect(chat.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(chat)
    expect(chat.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(chat)
    expect(chat.getAttribute('aria-expanded')).toBe('false')
  })
})
