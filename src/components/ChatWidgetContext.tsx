import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

interface ChatWidgetState {
  open: boolean
  pendingProjectId: string | null
  pendingChannelId: string | null
  openWidget: () => void
  closeWidget: () => void
  openProjectChat: (projectId: string) => void
  /** Open the widget on a conversation by id (email deep link); an unknown id leaves the channel list. */
  openChannel: (channelId: string) => void
  clearPendingChannelId: () => void
  clearPendingProjectId: () => void
}

const ChatWidgetContext = createContext<ChatWidgetState | null>(null)

export function ChatWidgetProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [pendingProjectId, setPendingProjectId] = useState<string | null>(null)

  const [pendingChannelId, setPendingChannelId] = useState<string | null>(null)

  const openChannel = useCallback((channelId: string) => {
    setPendingChannelId(channelId)
    setOpen(true)
  }, [])

  const openProjectChat = useCallback((projectId: string) => {
    setPendingProjectId(projectId)
    setOpen(true)
  }, [])

  const value: ChatWidgetState = {
    open,
    pendingProjectId,
    pendingChannelId,
    openWidget: () => setOpen(true),
    closeWidget: () => setOpen(false),
    openProjectChat,
    openChannel,
    clearPendingChannelId: () => setPendingChannelId(null),
    clearPendingProjectId: () => setPendingProjectId(null),
  }

  return <ChatWidgetContext.Provider value={value}>{children}</ChatWidgetContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook co-located with its provider; splitting would touch every importer (only dev fast-refresh is affected)
export function useChatWidget() {
  const ctx = useContext(ChatWidgetContext)
  if (!ctx) throw new Error('useChatWidget must be used within ChatWidgetProvider')
  return ctx
}
