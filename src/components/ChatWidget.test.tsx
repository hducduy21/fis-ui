import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeChat } from '../test/fakeChatClient'
import { ChatWidget } from './ChatWidget'
import { ChatWidgetProvider, useChatWidget } from './ChatWidgetContext'
import { setSession } from '../auth/session'

const h = vi.hoisted(() => ({ fake: null as unknown as ReturnType<typeof createFakeChat> }))

vi.mock('../api/stompAuth', () => ({
  createChatClient: (url: string, cb: Parameters<ReturnType<typeof createFakeChat>['factory']>[1]) => h.fake.factory(url, cb),
}))
vi.mock('../hooks/useAvatar', () => ({ useAvatar: () => ({ src: null }) }))
vi.mock('../api/chat', () => ({
  chatApi: {
    getChannels: vi.fn(async () => ({
      projectChannels: [],
      supportChannels: [
        { id: 'c1', name: 'Acme help', type: 'SUPPORT', projectId: null, createdAt: '', lastMessageAt: null, unreadCount: 0 },
      ],
    })),
    getMessages: vi.fn(async () => []),
    markAsRead: vi.fn(async () => undefined),
  },
}))

async function openChannelAndType(text: string) {
  render(
    <ChatWidgetProvider>
      <ChatWidget />
    </ChatWidgetProvider>,
  )
  fireEvent.click(screen.getByTitle('Chat with Orivo team'))
  act(() => h.fake.connect())
  fireEvent.click(await screen.findByText('Acme help'))
  const box = await screen.findByPlaceholderText('Message…')
  fireEvent.change(box, { target: { value: text } })
  fireEvent.keyDown(box, { key: 'Enter' })
  return box as HTMLTextAreaElement
}

describe('ChatWidget send at token expiry (BUG-046)', () => {
  beforeEach(() => {
    h.fake = createFakeChat()
    Element.prototype.scrollIntoView = vi.fn()
    setSession({ token: 't', refreshToken: 'r', userId: 'me', email: 'a@b.c', fullName: 'Me', role: 'CUSTOMER' })
  })
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  it('resends the message once after TOKEN_EXPIRED -> reconnect', async () => {
    await openChannelAndType('hello')
    expect(h.fake.sentBodies()).toEqual([JSON.stringify({ content: 'hello' })])

    act(() => h.fake.reject('TOKEN_EXPIRED'))
    act(() => h.fake.connect())

    await waitFor(() => expect(h.fake.sentBodies()).toHaveLength(2))
    expect(h.fake.client.publish).toHaveBeenLastCalledWith({ destination: '/app/chat/c1', body: JSON.stringify({ content: 'hello' }) })

    // A later reconnect does not send it again
    act(() => h.fake.reject('TOKEN_EXPIRED'))
    act(() => h.fake.connect())
    expect(h.fake.sentBodies()).toHaveLength(2)
  })

  it('keeps the message in the input with an error when it cannot be delivered', async () => {
    const box = await openChannelAndType('hello')
    expect(box.value).toBe('')

    act(() => h.fake.reject('TOKEN_EXPIRED'))
    act(() => h.fake.stopped())

    expect(box.value).toBe('hello')
    expect(screen.getByRole('alert').textContent).toMatch(/not sent/i)
  })
})

describe('ChatWidget layout and labels (BUG-061, BUG-062)', () => {
  beforeEach(() => {
    h.fake = createFakeChat()
    Element.prototype.scrollIntoView = vi.fn()
    setSession({ token: 't', refreshToken: 'r', userId: 'me', email: 'a@b.c', fullName: 'Me', role: 'CUSTOMER' })
  })
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  it('fits a 375px viewport: no fixed 380px width, 16px side gutters below `sm`', async () => {
    await openChannelAndType('')
    const panel = screen.getByTestId('chat-panel')
    expect(panel.style.width).toBe('')
    expect(panel.style.right).toBe('')
    expect(panel.className).toMatch(/(^| )left-4( |$)/)
    expect(panel.className).toMatch(/(^| )right-4( |$)/)
    expect(panel.className).toMatch(/sm:w-\[380px\]/)
  })

  it('names the icon buttons and the message box', async () => {
    await openChannelAndType('hi')
    expect(screen.getByRole('button', { name: 'Send message' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Back to channels' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Close chat' })).toBeTruthy()
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeTruthy()
  })
})

describe('ChatWidget embedded (UI v2 header popover, US-71)', () => {
  beforeEach(() => {
    h.fake = createFakeChat()
    Element.prototype.scrollIntoView = vi.fn()
    setSession({ token: 't', refreshToken: 'r', userId: 'me', email: 'a@b.c', fullName: 'Me', role: 'CUSTOMER' })
  })
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  function Toggle() {
    const { open, openWidget } = useChatWidget()
    return <button onClick={openWidget}>{open ? 'is-open' : 'is-closed'}</button>
  }

  it('has no floating button, opens from the context, shows status and sends, Escape closes', async () => {
    render(
      <ChatWidgetProvider>
        <Toggle />
        <ChatWidget embedded />
      </ChatWidgetProvider>,
    )
    expect(screen.queryByTitle('Chat with Orivo team')).toBeNull()
    fireEvent.click(screen.getByText('is-closed'))
    expect(screen.getByTestId('chat-panel')).toBeTruthy()
    expect(screen.getByText('Connecting…')).toBeTruthy()
    act(() => h.fake.connect())
    expect(screen.getByText('Connected')).toBeTruthy()
    fireEvent.click(await screen.findByText('Acme help'))
    const box = await screen.findByPlaceholderText('Message…')
    fireEvent.change(box, { target: { value: 'hi' } })
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(h.fake.sentBodies()).toEqual([JSON.stringify({ content: 'hi' })])
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByTestId('chat-panel')).toBeNull()
  })

  it('shows Reconnecting after the socket closes and Disconnected when the client gives up (BUG-101)', () => {
    render(
      <ChatWidgetProvider>
        <Toggle />
        <ChatWidget embedded />
      </ChatWidgetProvider>,
    )
    fireEvent.click(screen.getByText('is-closed'))
    act(() => h.fake.connect())
    expect(screen.getByText('Connected')).toBeTruthy()
    act(() => h.fake.reject('SOCKET'))
    expect(screen.getByText('Reconnecting…')).toBeTruthy()
    act(() => h.fake.connect())
    expect(screen.getByText('Connected')).toBeTruthy()
    act(() => h.fake.reject('SOCKET'))
    act(() => h.fake.stopped())
    expect(screen.getByText('Disconnected')).toBeTruthy()
  })
})
