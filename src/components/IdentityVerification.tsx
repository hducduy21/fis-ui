import { useRef, useState } from 'react'
import type { TFn } from '../data/i18n'
import { formatVerifiedTime } from '../data/identityVerification'

interface Props {
  t: TFn
  /** The action is offered: the document waits for verification and may be acted on. */
  awaiting: boolean
  verifiedAt: string | null | undefined
  /** Blocks the button while the record is being loaded again. */
  disabled?: boolean
  /** Sends the verification; resolves to the error to show here, or null. */
  onVerify: () => Promise<string | null>
}

/** "Verify identity" button that turns into a badge (project contract US-22, CR appendix US-29). */
export function IdentityVerification({ t, awaiting, verifiedAt, disabled, onVerify }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inFlight = useRef(false)

  // BUG-075 lesson: after a stale-page failure the refetched record is no longer awaiting; keep the error visible.
  // BUG-084: after Orivo signs the step moves on, but the verification time stays visible as an audit trail.
  if (!awaiting) {
    if (error) return <ErrorAlert text={error} />
    return verifiedAt ? <VerifiedBadge time={verifiedAt} t={t} /> : null
  }

  async function verify() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    const failure = await onVerify()
    setError(failure ?? '')
    inFlight.current = false
    setBusy(false)
  }

  if (verifiedAt) return <VerifiedBadge time={verifiedAt} t={t} />

  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-[12.5px] text-(--app-ink2)">{t('contractView.identity.helper')}</p>
      <button
        type="button"
        onClick={() => void verify()}
        disabled={busy || disabled}
        aria-busy={busy}
        className="cursor-pointer self-start rounded-[7px] border-0 bg-(--blue-600) px-3 py-2 text-[13px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--blue-600) disabled:cursor-default disabled:opacity-60"
      >
        {busy ? t('contractView.identity.submitting') : t('contractView.identity.button')}
      </button>
      {error && <ErrorAlert text={error} />}
    </div>
  )
}

function ErrorAlert({ text }: { text: string }) {
  return (
    <div role="alert" className="text-[12.5px] text-red-600">
      {text}
    </div>
  )
}

function VerifiedBadge({ time, t }: { time: string; t: TFn }) {
  return (
    <div
      role="status"
      className="self-start rounded-full border border-emerald-600 px-3 py-1 text-[12.5px] font-semibold text-emerald-700"
    >
      {t('contractView.identity.verifiedAt', { time: formatVerifiedTime(time) })}
    </div>
  )
}
