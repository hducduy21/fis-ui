import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeChat } from '../../../test/fakeChatClient'
import { ScreenAdminMessages } from './Messages'
import { setSession } from '../../../auth/session'

const h = vi.hoisted(() => ({ fake: null as unknown as ReturnType<typeof createFakeChat> }))

vi.mock('../../../api/stompAuth', () => ({
  createChatClient: (url: string, cb: Parameters<ReturnType<typeof createFakeChat>['factory']>[1]) => h.fake.factory(url, cb),
}))
vi.mock('../../../hooks/useAvatar', () => ({ useAvatar: () => ({ src: null }) }))
vi.mock('../../../api/chat', () => ({
  chatApi: {
    getChannels: vi.fn(async () => ({
      projectChannels: [],
      supportChannels: [
        { id: 'c1', name: 'Acme support', type: 'SUPPORT', projectId: null, createdAt: '', lastMessageAt: null, unreadCount: 0 },
      ],
    })),
    getMessages: vi.fn(async () => []),
    markAsRead: vi.fn(async () => undefined),
  },
}))

const t = (key: string) => key

async function openChannelAndType(text: string) {
  render(
    <MemoryRouter>
      <ScreenAdminMessages t={t as never} />
    </MemoryRouter>,
  )
  act(() => h.fake.connect())
  fireEvent.click(await screen.findByText('Acme support'))
  const box = (await screen.findByPlaceholderText('admin.messages.placeholder')) as HTMLTextAreaElement
  fireEvent.change(box, { target: { value: text } })
  fireEvent.keyDown(box, { key: 'Enter' })
  return box
}

describe('admin Messages send at token expiry (BUG-046)', () => {
  beforeEach(() => {
    h.fake = createFakeChat()
    Element.prototype.scrollIntoView = vi.fn()
    setSession({ token: 't', refreshToken: 'r', userId: 'me', email: 'a@b.c', fullName: 'Admin', role: 'ADMIN' })
  })
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  it('resends the message once after TOKEN_EXPIRED -> reconnect, not after its echo', async () => {
    await openChannelAndType('hi there')
    act(() => h.fake.reject('TOKEN_EXPIRED'))
    act(() => h.fake.connect())
    await waitFor(() => expect(h.fake.sentBodies()).toHaveLength(2))
    expect(h.fake.sentBodies()[1]).toBe(JSON.stringify({ content: 'hi there' }))

    act(() =>
      h.fake.subs['/topic/channel/c1']({
        body: JSON.stringify({ id: 'm1', channelId: 'c1', senderId: 'me', senderName: 'Admin', senderRole: 'ADMIN', content: 'hi there', createdAt: '2026-12-11T00:00:00Z' }),
      }),
    )
    act(() => h.fake.reject('TOKEN_EXPIRED'))
    act(() => h.fake.connect())
    expect(h.fake.sentBodies()).toHaveLength(2)
  })

  it('restores the message with an error when the resend is rejected again', async () => {
    const box = await openChannelAndType('hi there')
    act(() => h.fake.reject('TOKEN_EXPIRED'))
    act(() => h.fake.connect())
    await waitFor(() => expect(h.fake.sentBodies()).toHaveLength(2))
    act(() => h.fake.reject('TOKEN_EXPIRED'))

    expect(box.value).toBe('hi there')
    expect(screen.getByRole('alert').textContent).toBe('admin.messages.sendFailed')
  })
})
