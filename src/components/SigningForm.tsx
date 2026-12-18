import { useId, useRef, useState } from 'react'
import type { CustomerSignRequest } from '../api/types'
import type { TFn } from '../data/i18n'
import { canSign, SIGN_PLACE_MAX, toSignRequest, validatePlace } from '../data/signature'
import { Button, Checkbox, Input } from './ui'
import { SignaturePad } from './SignaturePad'

export type SignOutcome =
  | { ok: true }
  | { ok: false; error?: string; fieldErrors?: Record<string, string> }

type Props = {
  /** False while the document cannot be signed yet. */
  ready: boolean
  title: string
  agreeLabel: string
  /** Says why signing is not possible yet, while `ready` is false. */
  lockedHint?: string
  /** Overrides the default "Sign" button text (e.g. "Sign the contract"). */
  submitLabel?: string
  /** The caller already shows a heading; keep the title for assistive tech only. */
  hideTitle?: boolean
  t: TFn
  /** Sends the signature; must resolve, not reject. */
  onSubmit: (request: CustomerSignRequest) => Promise<SignOutcome>
}

/**
 * Signature, agreement and place of signing (project contract and CR appendix). It may be rendered
 * inside another form, so it has none of its own and Enter must not submit the outer one.
 */
export function SigningForm({
  ready,
  title,
  agreeLabel,
  lockedHint,
  submitLabel,
  hideTitle = false,
  t,
  onSubmit,
}: Props) {
  const id = useId()
  const [signature, setSignature] = useState<string | null>(null)
  const [agreed, setAgreed] = useState(false)
  const [place, setPlace] = useState('')
  const [touched, setTouched] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [signed, setSigned] = useState(false)
  // Blocks a second click that arrives before the button is re-rendered as disabled.
  const pending = useRef(false)

  const disabled = !ready || busy || signed
  const placeCode = validatePlace(place)
  const placeError =
    serverErrors.signPlace ||
    (placeCode && touched ? t(`contractView.sign.placeError.${placeCode}`) : '')

  function forget(field: string) {
    setServerErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  async function sign() {
    if (pending.current || !signature || !canSign({ ready, signature, agreed, place })) return
    pending.current = true
    setBusy(true)
    setError('')
    setServerErrors({})
    const outcome = await onSubmit(toSignRequest(signature, agreed, place))
    setBusy(false)
    if (outcome.ok) {
      // Stays locked: the document is signed even while the screen is still reloading.
      setSigned(true)
      return
    }
    setError(outcome.error ?? '')
    setServerErrors(outcome.fieldErrors ?? {})
    pending.current = false
  }

  const fieldError = (message: string | undefined, errorId?: string) =>
    message && (
      <div id={errorId} role="alert" className="v2-error mt-1">
        {message}
      </div>
    )

  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-[18px]"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault()
      }}
    >
      <h2
        id={`${id}-title`}
        className={
          hideTitle ? 'sr-only' : 'm-0 text-[18px] leading-[1.3] font-bold tracking-[-0.02em]'
        }
      >
        {title}
      </h2>
      {!ready && !signed && lockedHint && (
        <p className="m-0 text-v2-sm text-v2-ink3">{lockedHint}</p>
      )}
      <div className="v2-field">
        <span className="v2-label">{t('sign.signatureLabel')}</span>
        <SignaturePad
          t={t}
          disabled={disabled}
          empty={signature === null}
          onChange={(value) => {
            setSignature(value)
            forget('signatureImage')
          }}
        />
        {fieldError(serverErrors.signatureImage)}
      </div>
      <Input
        label={`${t('contractView.sign.place')} *`}
        value={place}
        required
        maxLength={SIGN_PLACE_MAX}
        disabled={disabled}
        autoComplete="off"
        placeholder={t('sign.placePlaceholder')}
        error={placeError || undefined}
        onChange={(e) => {
          setPlace(e.target.value)
          setTouched(true)
          forget('signPlace')
        }}
      />
      <div>
        <Checkbox
          checked={agreed}
          disabled={disabled}
          label={agreeLabel}
          onChange={(e) => {
            setAgreed(e.target.checked)
            forget('agreed')
          }}
        />
        {fieldError(serverErrors.agreed)}
      </div>
      {fieldError(error)}
      <Button
        onClick={() => void sign()}
        disabled={disabled || !canSign({ ready, signature, agreed, place })}
        aria-busy={busy}
        className="self-start"
      >
        {busy ? t('contractView.sign.submitting') : (submitLabel ?? t('contractView.sign.submit'))}
      </Button>
    </div>
  )
}
