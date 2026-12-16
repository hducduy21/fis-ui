import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notificationsApi } from '../../api/notifications'
import type { NotificationResponse } from '../../api/types'
import { makeT } from '../../data/i18n'
import { badgeText } from '../../data/notificationBadge'
import { MarkReadNotice } from './MarkReadNotice'
import { NotificationCenter } from './NotificationCenter'
import { UnreadBadge } from './UnreadBadge'

vi.mock('../../api/notifications', () => ({
  notificationsApi: { list: vi.fn(), markRead: vi.fn(), markAllRead: vi.fn() },
}))

const row = (id: string, read: boolean, createdAt: string): NotificationResponse => ({
  id,
  title: `Title ${id}`,
  body: 'body',
  kind: 'GENERAL',
  projectName: null,
  projectId: null,
  read,
  createdAt,
})

const rows = [row('old', true, '2026-12-01T00:00:00Z'), row('new', false, '2026-12-02T00:00:00Z')]
const ok = <T,>(data: T) => ({ success: true, message: '', data })

function setup(onChange = vi.fn()) {
  render(
    <MemoryRouter>
      <NotificationCenter t={makeT('en')} area="app" onChange={onChange} />
    </MemoryRouter>,
  )
  return onChange
}

const titles = () => screen.getAllByText(/^Title /).map((e) => e.textContent)

describe('badge', () => {
  afterEach(cleanup)

  it('hides at 0 and caps above 99', () => {
    expect(badgeText(0)).toBeNull()
    expect(badgeText(1)).toBe('1')
    expect(badgeText(99)).toBe('99')
    expect(badgeText(100)).toBe('99+')
    const { container } = render(<UnreadBadge count={0} label="0 unread" />)
    expect(container.firstChild).toBeNull()
  })
})

describe('NotificationCenter', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(notificationsApi.list).mockResolvedValue(ok(rows))
    vi.mocked(notificationsApi.markRead).mockResolvedValue(ok(null as never))
    vi.mocked(notificationsApi.markAllRead).mockResolvedValue(ok(null))
  })
  afterEach(cleanup)

  it('lists newest first and filters the Unread tab', async () => {
    setup()
    await screen.findByText('Title new')
    expect(titles()).toEqual(['Title new', 'Title old'])
    fireEvent.click(screen.getByRole('button', { name: 'Unread (1)' }))
    expect(titles()).toEqual(['Title new'])
  })

  it('marks all as read and refreshes the badge', async () => {
    const onChange = setup()
    fireEvent.click(await screen.findByRole('button', { name: 'Mark all as read' }))
    await vi.waitFor(() => expect(onChange).toHaveBeenCalled())
    fireEvent.click(screen.getByRole('button', { name: 'Unread' }))
    expect(screen.getByText('All caught up!')).toBeTruthy()
  })

  it('restores the unread state when mark all fails', async () => {
    vi.mocked(notificationsApi.markAllRead).mockRejectedValue(new Error('x'))
    const onChange = setup()
    fireEvent.click(await screen.findByRole('button', { name: 'Mark all as read' }))
    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      'Could not mark all notifications as read',
    )
    expect(screen.getByRole('button', { name: 'Unread (1)' })).toBeTruthy()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('restores the unread state when mark read fails', async () => {
    vi.mocked(notificationsApi.markRead).mockRejectedValue(new Error('x'))
    setup()
    fireEvent.click(await screen.findByRole('button', { name: /Title new/ }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Unread (1)' })).toBeTruthy()
  })

  it.each([
    ['app', '/app/projects/p1'],
    ['admin', '/admin/projects/p1'],
  ] as const)(
    'shows an error when mark read fails on a row that navigates (%s)',
    async (area, target) => {
      vi.mocked(notificationsApi.list).mockResolvedValue(
        ok([{ ...row('new', false, '2026-12-02T00:00:00Z'), projectId: 'p1' }]),
      )
      vi.mocked(notificationsApi.markRead).mockRejectedValue(new Error('500'))
      const t = makeT('en')
      render(
        <MemoryRouter>
          <Routes>
            <Route path="/" element={<NotificationCenter t={t} area={area} />} />
            <Route path={target} element={<div>project page</div>} />
          </Routes>
          <MarkReadNotice t={t} />
        </MemoryRouter>,
      )
      fireEvent.click(await screen.findByRole('button', { name: /Title new/ }))
      expect(screen.getByText('project page')).toBeTruthy()
      expect((await screen.findByRole('alert')).textContent).toContain(
        'Could not mark the notification as read',
      )
      fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
      expect(screen.queryByRole('alert')).toBeNull()
    },
  )

  it('shows the empty state', async () => {
    vi.mocked(notificationsApi.list).mockResolvedValue(ok([]))
    setup()
    expect(await screen.findByText('No notifications yet')).toBeTruthy()
  })

  it('shows a load error and retries', async () => {
    vi.mocked(notificationsApi.list).mockRejectedValueOnce(new Error('x'))
    setup()
    fireEvent.click(await screen.findByRole('button', { name: /retry/i }))
    expect(await screen.findByText('Title new')).toBeTruthy()
  })
})
