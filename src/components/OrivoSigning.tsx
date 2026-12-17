import { useId, useRef, useState } from 'react'
import type { TFn } from '../data/i18n'
import { SignaturePad } from './SignaturePad'

interface Props {
  t: TFn
  /** False until the customer's identity is verified: the pad and button stay disabled with a hint. */
  verified: boolean
  /** Extra lock, e.g. while the record is being reloaded. */
  locked?: boolean
  /** Signs with the base64 PNG (no data-URL prefix); resolves to an error message or null. */
  onSign: (signatureImage: string) => Promise<string | null>
}

/** The Orivo signature pad and submit, shared by the contract and the CR appendix. */
export function OrivoSigning({ t, verified, locked = false, onSign }: Props) {
  const id = useId()
  const [signature, setSignature] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)
  const disabled = !verified || busy || locked
  const hintId = `${id}-hint`

  async function sign() {
    if (inFlight.current || !signature || !verified) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      const failure = await onSign(signature.replace(/^data:image\/png;base64,/, ''))
      if (failure) setError(failure)
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <div role="group" aria-labelledby={`${id}-title`} className="flex flex-col gap-3">
      <div id={`${id}-title`} className="text-[12.5px] font-semibold text-(--app-ink)">
        {t('contractView.orivoSign.title')}
      </div>
      {!verified && (
        <p id={hintId} className="m-0 text-[12.5px] text-(--app-ink2)">
          {t('contractView.orivoSign.waiting')}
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
        aria-describedby={!verified ? hintId : undefined}
        className="cursor-pointer self-start rounded-[7px] border-0 bg-(--blue-600) px-3 py-2 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? t('contractView.orivoSign.submitting') : t('contractView.orivoSign.submit')}
      </button>
    </div>
  )
}
