import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeChat } from '../../../test/fakeChatClient'
import { makeT } from '../../../data/i18n'
import { setSession } from '../../../auth/session'
import { ScreenAdminMessages } from './Messages'

const h = vi.hoisted(() => ({ fake: null as unknown as ReturnType<typeof createFakeChat> }))

vi.mock('../../../api/stompAuth', () => ({
  createChatClient: (url: string, cb: Parameters<ReturnType<typeof createFakeChat>['factory']>[1]) => h.fake.factory(url, cb),
}))
vi.mock('../../../hooks/useAvatar', () => ({ useAvatar: () => ({ src: null }) }))
vi.mock('../../../api/chat', () => ({
  chatApi: {
    getChannels: vi.fn(async () => ({
      projectChannels: [
        { id: 'p1', name: 'Project Alpha', type: 'PROJECT', projectId: 'x', createdAt: '', lastMessageAt: null, unreadCount: 0 },
      ],
      supportChannels: [],
    })),
    getMessages: vi.fn(async () => []),
    markAsRead: vi.fn(async () => undefined),
  },
}))

const t = makeT('en')

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <ScreenAdminMessages t={t} />
    </MemoryRouter>,
  )
}

describe('admin Messages deep link (?channel=)', () => {
  beforeEach(() => {
    h.fake = createFakeChat()
    Element.prototype.scrollIntoView = vi.fn()
    setSession({ token: 't', refreshToken: 'r', userId: 'me', email: 'a@b.c', fullName: 'Me', role: 'ADMIN' })
  })
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  it('opens the linked conversation', async () => {
    renderAt('/admin/messages?channel=p1')
    expect(await screen.findByPlaceholderText(t('admin.messages.placeholder'))).toBeTruthy()
  })

  it('keeps the default view for an unknown or foreign id', async () => {
    renderAt('/admin/messages?channel=nope')
    expect(await screen.findByText('Project Alpha')).toBeTruthy()
    expect(screen.getByText(t('admin.messages.selectChannel'))).toBeTruthy()
  })
})
