import { useState, useEffect, useCallback } from 'react'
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

export function useAvatar(userId: string | null | undefined): { src: string | null; refetch: () => void } {
  const [src, setSrc] = useState<string | null>(userId ? (cache.get(userId)?.src ?? null) : null)

  useEffect(() => {
    if (!userId) {
      setSrc(null)
      return
    }
    const entry = getEntry(userId)
    const listener: Listener = setSrc
    entry.listeners.add(listener)
    setSrc(entry.src)
    if (!entry.fetched && !entry.loading) load(userId)
    return () => {
      entry.listeners.delete(listener)
    }
  }, [userId])

  const refetch = useCallback(() => {
    if (userId) invalidateAvatar(userId)
  }, [userId])

  return { src, refetch }
}
