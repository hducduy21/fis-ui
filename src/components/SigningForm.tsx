import { useId, useRef, useState } from 'react'
import type { CustomerSignRequest } from '../api/types'
import type { TFn } from '../data/i18n'
import { canSign, SIGN_PLACE_MAX, toSignRequest, validatePlace } from '../data/signature'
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
  t: TFn
  /** Sends the signature; must resolve, not reject. */
  onSubmit: (request: CustomerSignRequest) => Promise<SignOutcome>
}

/**
 * Signature, agreement and place of signing (project contract and CR appendix). It may be rendered
 * inside another form, so it has none of its own and Enter must not submit the outer one.
 */
export function SigningForm({ ready, title, agreeLabel, lockedHint, t, onSubmit }: Props) {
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
      <div id={errorId} role="alert" className="mt-1 text-[12.5px] text-red-600">
        {message}
      </div>
    )

  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-3 border-0 border-t border-solid border-(--app-border) pt-3"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault()
      }}
    >
      <h2 id={`${id}-title`} className="m-0 text-sm font-semibold text-(--app-ink)">
        {title}
      </h2>
      {!ready && !signed && lockedHint && (
        <p className="m-0 text-[12.5px] text-(--app-ink2)">{lockedHint}</p>
      )}
      <div>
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
      <div>
        <label
          htmlFor={`${id}-place`}
          className="mb-1 block text-[12px] font-semibold text-(--app-ink2)"
        >
          {t('contractView.sign.place')} *
        </label>
        <input
          id={`${id}-place`}
          value={place}
          required
          maxLength={SIGN_PLACE_MAX}
          disabled={disabled}
          autoComplete="off"
          aria-invalid={!!placeError}
          aria-describedby={placeError ? `${id}-place-error` : undefined}
          className="box-border w-full rounded-lg border border-(--app-border) bg-(--app-bg) px-3 py-2 text-[13.5px] text-(--app-ink) aria-invalid:border-red-600 disabled:opacity-60"
          onChange={(e) => {
            setPlace(e.target.value)
            setTouched(true)
            forget('signPlace')
          }}
        />
        {fieldError(placeError, `${id}-place-error`)}
      </div>
      <div>
        <label className="flex items-start gap-2 text-[13px] text-(--app-ink)">
          <input
            type="checkbox"
            checked={agreed}
            disabled={disabled}
            onChange={(e) => {
              setAgreed(e.target.checked)
              forget('agreed')
            }}
          />
          {agreeLabel}
        </label>
        {fieldError(serverErrors.agreed)}
      </div>
      {fieldError(error)}
      <button
        type="button"
        onClick={() => void sign()}
        disabled={disabled || !canSign({ ready, signature, agreed, place })}
        className="cursor-pointer rounded-[7px] border-0 bg-(--blue-600) px-3 py-2 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? t('contractView.sign.submitting') : t('contractView.sign.submit')}
      </button>
    </div>
  )
}
