import { useEffect } from 'react'
import { notificationsApi } from '../api/notifications'
import { useAsync } from './useAsync'

export const UNREAD_POLL_INTERVAL_MS = 30000

/** Unread notification count of the caller, polled. A failed poll keeps the last value. */
export function useUnreadCount(): { count: number; refetch: () => void } {
  const { data, refetch } = useAsync(notificationsApi.unreadCount)

  useEffect(() => {
    const id = window.setInterval(refetch, UNREAD_POLL_INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [refetch])

  return { count: data?.count ?? 0, refetch }
}
