import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'

export type PdfState =
  | { status: 'loading' }
  | { status: 'ready'; url: string }
  | { status: 'notFound' }
  | { status: 'error' }

/**
 * Fetches a PDF with the bearer token and exposes it as a temporary object URL.
 * `load` must be a stable function (an API client method).
 */
export function usePdfBlob(id: string, load: (id: string) => Promise<Blob>) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<{ key: string; pdf: PdfState } | null>(null)
  const key = `${id}:${version}`

  useEffect(() => {
    let cancelled = false
    let url: string | null = null
    load(id)
      .then((blob) => {
        if (cancelled) return
        url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
        setResult({ key, pdf: { status: 'ready', url } })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const notFound = axios.isAxiosError(err) && err.response?.status === 404
        setResult({ key, pdf: { status: notFound ? 'notFound' : 'error' } })
      })
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [id, key, load])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const pdf: PdfState = result?.key === key ? result.pdf : { status: 'loading' }

  return { pdf, reload }
}
