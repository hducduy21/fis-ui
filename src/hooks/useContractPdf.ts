import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { projectsApi } from '../api/projects'

export type ContractPdf =
  | { status: 'loading' }
  | { status: 'ready'; url: string }
  | { status: 'notFound' }
  | { status: 'error' }

/** Fetches the contract with the bearer token and exposes it as a temporary object URL. */
export function useContractPdf(projectId: string) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<{ key: string; pdf: ContractPdf } | null>(null)
  const key = `${projectId}:${version}`

  useEffect(() => {
    let cancelled = false
    let url: string | null = null
    projectsApi
      .contract(projectId)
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
  }, [projectId, key])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const pdf: ContractPdf = result?.key === key ? result.pdf : { status: 'loading' }

  return { pdf, reload }
}
