import { useId, useRef, useState } from 'react'
import axios from 'axios'
import { adminApi } from '../api/admin'
import type { ProjectDetailResponse } from '../api/types'
import {
  fisSignEnabled,
  fisSignErrorText,
  isStaleFisSignCode,
  showFisSignPanel,
} from '../data/fisSign'
import type { TFn } from '../data/i18n'
import { SignaturePad } from './SignaturePad'

interface Props {
  project: ProjectDetailResponse
  t: TFn
  /** Called with the refreshed project after a successful sign, or with nothing when the project may be stale. */
  onUpdated: (project?: ProjectDetailResponse) => void
}

/** Admin panel: draw the FIS signature and sign the contract (US-23). Nothing is stored between signings. */
export function FisSignPanel({ project, t, onUpdated }: Props) {
  const id = useId()
  const [signature, setSignature] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)

  if (!showFisSignPanel(project)) return null
  const requested = fisSignEnabled(project)
  const disabled = !requested || busy
  const hintId = `${id}-hint`

  async function sign() {
    if (inFlight.current || !signature || !requested) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      const result = await adminApi.fisSign(project.id, {
        signatureImage: signature.replace(/^data:image\/png;base64,/, ''),
      })
      if (result.success && result.data) onUpdated(result.data)
      else setError(fisSignErrorText(undefined, t))
    } catch (err) {
      const code = axios.isAxiosError<{ code?: string }>(err) ? err.response?.data?.code : undefined
      setError(fisSignErrorText(code, t))
      if (isStaleFisSignCode(code)) onUpdated()
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <div role="group" aria-labelledby={`${id}-title`} className="flex flex-col gap-3">
      <div id={`${id}-title`} className="text-[12.5px] font-semibold text-(--app-ink)">
        {t('contractView.fisSign.title')}
      </div>
      {!requested && (
        <p id={hintId} className="m-0 text-[12.5px] text-(--app-ink2)">
          {t('contractView.fisSign.waiting')}
        </p>
      )}
      <SignaturePad t={t} disabled={disabled} empty={signature === null} onChange={setSignature} />
      {error && (
        <div role="alert" className="text-[12.5px] text-red-600">
          {error}
        </div>
      )}
      <button
        type="button"
        onClick={() => void sign()}
        disabled={disabled || signature === null}
        aria-busy={busy}
        aria-describedby={!requested ? hintId : undefined}
        className="cursor-pointer self-start rounded-[7px] border-0 bg-(--blue-600) px-3 py-2 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? t('contractView.fisSign.submitting') : t('contractView.fisSign.submit')}
      </button>
    </div>
  )
}
