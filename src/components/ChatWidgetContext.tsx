import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

interface ChatWidgetState {
  open: boolean
  pendingProjectId: string | null
  openWidget: () => void
  closeWidget: () => void
  openProjectChat: (projectId: string) => void
  clearPendingProjectId: () => void
}

const ChatWidgetContext = createContext<ChatWidgetState | null>(null)

export function ChatWidgetProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [pendingProjectId, setPendingProjectId] = useState<string | null>(null)

  const openProjectChat = useCallback((projectId: string) => {
    setPendingProjectId(projectId)
    setOpen(true)
  }, [])

  const value: ChatWidgetState = {
    open,
    pendingProjectId,
    openWidget: () => setOpen(true),
    closeWidget: () => setOpen(false),
    openProjectChat,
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
