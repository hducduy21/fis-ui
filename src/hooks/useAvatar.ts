import { useEffect, useCallback, useSyncExternalStore } from 'react'
import { apiClient } from '../api/client'

type Listener = (src: string | null) => void

interface CacheEntry {
  src: string | null
  loading: boolean
  fetched: boolean
  listeners: Set<Listener>
}

const cache = new Map<string, CacheEntry>()

function getEntry(userId: string): CacheEntry {
  let entry = cache.get(userId)
  if (!entry) {
    entry = { src: null, loading: false, fetched: false, listeners: new Set() }
    cache.set(userId, entry)
  }
  return entry
}

function notify(entry: CacheEntry) {
  entry.listeners.forEach((l) => l(entry.src))
}

function load(userId: string) {
  const entry = getEntry(userId)
  if (entry.loading) return
  entry.loading = true
  apiClient
    .get<Blob>(`/api/users/${userId}/avatar`, { responseType: 'blob' })
    .then((res) => {
      entry.src = URL.createObjectURL(res.data)
      entry.loading = false
      entry.fetched = true
      notify(entry)
    })
    .catch(() => {
      entry.src = null
      entry.loading = false
      entry.fetched = true
      notify(entry)
    })
}

/** Forces a fresh fetch for this user (e.g. after a new avatar is uploaded) and notifies every mounted consumer. */
export function invalidateAvatar(userId: string): void {
  const entry = getEntry(userId)
  if (entry.src) URL.revokeObjectURL(entry.src)
  entry.src = null
  entry.fetched = false
  load(userId)
}

/**
 * Avatar image of a user as an object URL (fallback: `null`, the caller shows initials).
 * Pass `avatarUrl` when known (e.g. from GET /api/users/me): `null` means the user has no avatar,
 * so no request is made (BUG-049). `undefined` = unknown, the avatar is fetched once per user.
 */
export function useAvatar(
  userId: string | null | undefined,
  avatarUrl?: string | null,
): { src: string | null; refetch: () => void } {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!userId) return () => {}
      const entry = getEntry(userId)
      const listener: Listener = () => onChange()
      entry.listeners.add(listener)
      return () => {
        entry.listeners.delete(listener)
      }
    },
    [userId],
  )
  const src = useSyncExternalStore(subscribe, () => (userId ? (cache.get(userId)?.src ?? null) : null))

  useEffect(() => {
    if (!userId) return
    const entry = getEntry(userId)
    // Known to have no avatar: record it so other consumers of this user skip the request too.
    if (avatarUrl === null && !entry.loading) entry.fetched = true
    if (!entry.fetched && !entry.loading) load(userId)
  }, [userId, avatarUrl])

  const refetch = useCallback(() => {
    if (userId) invalidateAvatar(userId)
  }, [userId])

  return { src, refetch }
}
