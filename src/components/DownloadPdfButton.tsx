import { useRef, useState } from 'react'
import axios from 'axios'
import { codeFromErrorBody, filenameFromDisposition } from '../data/contractDownload'

interface Props {
  /** Authenticated request for the file bytes and its `Content-Disposition` header. */
  load: () => Promise<{ blob: Blob; disposition: string | null }>
  fallbackName: string
  label: string
  loadingLabel: string
  errorText: (code: string | undefined) => string
  className?: string
  /** Type of the saved file; PDF unless stated. */
  mimeType?: string
}

/** Authenticated file download (PDF by default) (no plain link: the bearer token goes in the header). */
export function DownloadPdfButton({
  load,
  fallbackName,
  label,
  loadingLabel,
  errorText,
  className,
  mimeType = 'application/pdf',
}: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inFlight = useRef(false)

  async function download() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      const { blob, disposition } = await load()
      const name = filenameFromDisposition(disposition, fallbackName)
      const url = URL.createObjectURL(new Blob([blob], { type: mimeType }))
      const a = document.createElement('a')
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch (err) {
      const code = axios.isAxiosError(err) ? await codeFromErrorBody(err.response?.data) : undefined
      setError(errorText(code))
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => void download()}
        disabled={busy}
        aria-busy={busy}
        className="inline-flex min-h-11 cursor-pointer items-center rounded-[7px] border border-(--app-border) bg-transparent px-3 py-2 text-[13px] font-semibold text-(--blue-600) disabled:cursor-default disabled:opacity-60"
      >
        {busy ? loadingLabel : label}
      </button>
      {error && (
        <div role="alert" className="mt-1 text-[12.5px] text-red-600">
          {error}
        </div>
      )}
    </div>
  )
}
