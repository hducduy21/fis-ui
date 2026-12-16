import { useRef, useState } from 'react'
import axios from 'axios'
import { projectsApi } from '../api/projects'
import { codeFromErrorBody, downloadErrorText, filenameFromDisposition } from '../data/contractDownload'
import type { TFn } from '../data/i18n'

interface Props {
  projectId: string
  /** Fallback filename base (`{number}.pdf`). */
  contractNumber?: string | null
  t: TFn
  className?: string
}

/** Authenticated PDF download (no plain link: the bearer token goes in the header). */
export function DownloadContractButton({ projectId, contractNumber, t, className }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inFlight = useRef(false)

  async function download() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      const { blob, disposition } = await projectsApi.downloadContract(projectId)
      const name = filenameFromDisposition(disposition, `${contractNumber || 'contract'}.pdf`)
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch (err) {
      const code = axios.isAxiosError(err) ? await codeFromErrorBody(err.response?.data) : undefined
      setError(downloadErrorText(code, t))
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
        className="cursor-pointer rounded-[7px] border border-(--app-border) bg-transparent px-3 py-2 text-[13px] font-semibold text-(--blue-600) disabled:cursor-default disabled:opacity-60"
      >
        {busy ? t('contractView.downloadFile.loading') : t('contractView.downloadFile.button')}
      </button>
      {error && (
        <div role="alert" className="mt-1 text-[12.5px] text-red-600">
          {error}
        </div>
      )}
    </div>
  )
}
