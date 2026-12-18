import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeChat } from '../test/fakeChatClient'
import { ChatLinkRedirect } from './ChatLinkRedirect'
import { ChatWidget } from './ChatWidget'
import { ChatWidgetProvider } from './ChatWidgetContext'
import { setSession } from '../auth/session'

const h = vi.hoisted(() => ({ fake: null as unknown as ReturnType<typeof createFakeChat> }))

vi.mock('../api/stompAuth', () => ({
  createChatClient: (url: string, cb: Parameters<ReturnType<typeof createFakeChat>['factory']>[1]) => h.fake.factory(url, cb),
}))
vi.mock('../hooks/useAvatar', () => ({ useAvatar: () => ({ src: null }) }))
vi.mock('../api/chat', () => ({
  chatApi: {
    getChannels: vi.fn(async () => ({
      projectChannels: [
        { id: 'p1', name: 'Project Alpha', type: 'PROJECT', projectId: 'x', createdAt: '', lastMessageAt: null, unreadCount: 0 },
      ],
      supportChannels: [
        { id: 'c1', name: 'Acme help', type: 'SUPPORT', projectId: null, createdAt: '', lastMessageAt: null, unreadCount: 0 },
      ],
    })),
    getMessages: vi.fn(async () => []),
    markAsRead: vi.fn(async () => undefined),
  },
}))

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <ChatWidgetProvider>
        <Routes>
          <Route path="/app/messages" element={<ChatLinkRedirect />} />
          <Route path="/app/dashboard" element={<div>dashboard</div>} />
        </Routes>
        <ChatWidget />
      </ChatWidgetProvider>
    </MemoryRouter>,
  )
}

describe('ChatLinkRedirect (/app/messages?channel=)', () => {
  beforeEach(() => {
    h.fake = createFakeChat()
    Element.prototype.scrollIntoView = vi.fn()
    setSession({ token: 't', refreshToken: 'r', userId: 'me', email: 'a@b.c', fullName: 'Me', role: 'CUSTOMER' })
  })
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  it('opens the widget on the linked conversation and goes to the dashboard', async () => {
    renderAt('/app/messages?channel=c1')
    expect(await screen.findByPlaceholderText('Message…')).toBeTruthy()
    expect(screen.getByText('dashboard')).toBeTruthy()
    expect(screen.getByText('Acme help')).toBeTruthy()
  })

  it('shows the channel list for an unknown or foreign id', async () => {
    renderAt('/app/messages?channel=nope')
    expect(await screen.findByText('Acme help')).toBeTruthy()
    expect(screen.queryByPlaceholderText('Message…')).toBeNull()
  })

  it('does not reopen the conversation after the widget is closed', async () => {
    renderAt('/app/messages?channel=c1')
    await screen.findByPlaceholderText('Message…')
    fireEvent.click(screen.getByTitle('Chat with Orivo team'))
    await waitFor(() => expect(screen.queryByPlaceholderText('Message…')).toBeNull())
  })
})
