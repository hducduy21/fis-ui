import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notificationsApi } from '../../api/notifications'
import type { NotificationResponse } from '../../api/types'
import { makeT } from '../../data/i18n'
import { CustomerNotificationCenter } from './CustomerNotificationCenter'

vi.mock('../../api/notifications', () => ({
  notificationsApi: { list: vi.fn(), markRead: vi.fn(), markAllRead: vi.fn() },
}))

const mk = (id: string, title: string, read: boolean, createdAt: string): NotificationResponse => ({
  id,
  title,
  body: `body ${id}`,
  kind: 'GENERAL',
  projectName: 'Alpha',
  projectId: 'p1',
  read,
  createdAt,
})

function setup(data: NotificationResponse[], onChange = vi.fn()) {
  vi.mocked(notificationsApi.list).mockResolvedValue({ success: true, message: '', data })
  render(
    <MemoryRouter>
      <CustomerNotificationCenter t={makeT('en')} onChange={onChange} />
    </MemoryRouter>,
  )
  return onChange
}

describe('CustomerNotificationCenter', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(notificationsApi.markAllRead).mockResolvedValue({
      success: true,
      message: '',
      data: null,
    })
  })
  afterEach(cleanup)

  it('groups unread on top and older under Earlier, with project and time', async () => {
    setup([
      mk('a', 'Old read', true, '2026-11-01T00:00:00Z'),
      mk('b', 'Fresh unread', false, '2026-12-01T00:00:00Z'),
    ])
    const earlierHeading = await screen.findByRole('heading', { name: 'Earlier' })
    // BUG-115: no "New" heading; the unread group is an unlabelled-by-heading list on top.
    expect(screen.queryByRole('heading', { name: 'New' })).toBeNull()
    const unreadList = screen.getByRole('list', { name: 'Unread' })
    expect(
      unreadList.compareDocumentPosition(earlierHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(within(unreadList).getByText('Fresh unread')).toBeTruthy()
    expect(within(earlierHeading.parentElement as HTMLElement).getByText('Old read')).toBeTruthy()
    expect(screen.getAllByText('Alpha')).toHaveLength(2)
  })

  it('mark all read calls the API and notifies the badge', async () => {
    const onChange = setup([mk('b', 'Fresh unread', false, '2026-12-01T00:00:00Z')])
    fireEvent.click(await screen.findByRole('button', { name: 'Mark all as read' }))
    await waitFor(() => expect(onChange).toHaveBeenCalled())
    expect(notificationsApi.markAllRead).toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Mark all as read' })).toBeNull()
  })

  it('shows the empty state', async () => {
    setup([])
    expect(await screen.findByText('No notifications yet')).toBeTruthy()
  })

  it('unread tab hides read items', async () => {
    setup([
      mk('a', 'Old read', true, '2026-11-01T00:00:00Z'),
      mk('b', 'Fresh unread', false, '2026-12-01T00:00:00Z'),
    ])
    fireEvent.click(await screen.findByRole('tab', { name: /Unread/ }))
    expect(screen.queryByText('Old read')).toBeNull()
    expect(screen.getByText('Fresh unread')).toBeTruthy()
  })

  it('shows a retry on load failure', async () => {
    vi.mocked(notificationsApi.list).mockRejectedValue(new Error('x'))
    render(
      <MemoryRouter>
        <CustomerNotificationCenter t={makeT('en')} />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('button', { name: 'Retry' })).toBeTruthy()
  })
})
