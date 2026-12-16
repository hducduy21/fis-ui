import { useState, useEffect, useCallback, useRef } from 'react'
import type { ApiResult } from '../api/types'

export interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: string | null
  /** The rejection behind `error`, for callers that react to the HTTP status. */
  errorCause: unknown
  refetch: () => void
}

export interface AsyncOptions {
  /** When false the request is skipped (e.g. its id is not known yet); `loading` is false. Default true. */
  enabled?: boolean
}

export function useAsync<T>(
  fn: () => Promise<ApiResult<T>>,
  deps: unknown[] = [],
  { enabled = true }: AsyncOptions = {},
): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [errorCause, setErrorCause] = useState<unknown>(null)
  const [tick, setTick] = useState(0)
  const fnRef = useRef(fn)
  useEffect(() => {
    fnRef.current = fn
  })

  // A changed dependency, refetch or enabled flag starts a new load (adjust state during render).
  const key: unknown[] = [...deps, tick, enabled]
  const [prevKey, setPrevKey] = useState<unknown[]>(key)
  if (prevKey.length !== key.length || key.some((v, i) => !Object.is(v, prevKey[i]))) {
    setPrevKey(key)
    setLoading(true)
    setError(null)
    setErrorCause(null)
  }

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    fnRef.current()
      .then((result) => {
        if (cancelled) return
        if (result.success && result.data !== null) {
          setData(result.data)
        } else {
          setError(result.message)
        }
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'An error occurred'
        setError(msg)
        setErrorCause(err)
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- caller-provided dependency list (spread); fn is read through fnRef
  }, [...deps, tick, enabled])

  const refetch = useCallback(() => setTick((t) => t + 1), [])

  return { data, loading: enabled && loading, error, errorCause, refetch }
}
