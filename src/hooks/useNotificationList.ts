import { useState } from 'react'
import { notificationsApi } from '../api/notifications'
import { parseServerDate } from '../data/serverDate'
import { useAsync } from './useAsync'

export type MarkError = 'one' | 'all' | null

/**
 * The caller's notifications (newest first) with optimistic mark-read: a row turns read at once
 * and goes back to unread, with `markError` set, when the request fails.
 */
export function useNotificationList(onChange?: () => void) {
  const { data, loading, error, refetch } = useAsync(notificationsApi.list)
  const [readIds, setReadIds] = useState<ReadonlySet<string>>(new Set())
  const [markError, setMarkError] = useState<MarkError>(null)

  const items = (data ?? [])
    .map((n) => (readIds.has(n.id) ? { ...n, read: true } : n))
    .sort((a, b) => parseServerDate(b.createdAt).getTime() - parseServerDate(a.createdAt).getTime())

  async function mark(
    ids: string[],
    kind: 'one' | 'all',
    request: () => Promise<unknown>,
    onFail?: () => void,
  ) {
    setMarkError(null)
    setReadIds((prev) => new Set([...prev, ...ids]))
    try {
      await request()
    } catch {
      setReadIds((prev) => new Set([...prev].filter((id) => !ids.includes(id))))
      setMarkError(kind)
      onFail?.()
      return
    }
    onChange?.()
  }

  return {
    items,
    loading: loading && !data,
    failed: !!error && !data,
    refetch,
    markError,
    /** `onFail` is for callers that may have unmounted the list by the time it fails. */
    markRead: (id: string, onFail?: () => void) =>
      mark([id], 'one', () => notificationsApi.markRead(id), onFail),
    markAllRead: () =>
      mark(
        items.filter((n) => !n.read).map((n) => n.id),
        'all',
        () => notificationsApi.markAllRead(),
      ),
  }
}
