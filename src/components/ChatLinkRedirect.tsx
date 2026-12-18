import { useEffect } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useChatWidget } from './ChatWidgetContext'

/**
 * `/app/messages?channel={id}` (link in the unread-chat email): opens the chat widget on that
 * conversation and moves to the dashboard. A missing, unknown or foreign id just opens the widget.
 */
export function ChatLinkRedirect() {
  const [params] = useSearchParams()
  const { openChannel, openWidget } = useChatWidget()
  const channelId = params.get('channel')

  useEffect(() => {
    if (channelId) openChannel(channelId)
    else openWidget()
    // openChannel/openWidget identities change on each provider render; run once per link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelId])

  return <Navigate to="/app/dashboard" replace />
}
