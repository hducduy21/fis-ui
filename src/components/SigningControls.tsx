import { useId, useRef, useState } from 'react'
import axios from 'axios'
import { projectsApi } from '../api/projects'
import type { TFn } from '../data/i18n'
import { serverFieldErrors } from '../data/projectSpecs'
import { canSign, SIGN_PLACE_MAX, toSignRequest, validatePlace } from '../data/signature'
import { SignaturePad } from './SignaturePad'

const INVALID_STEP = "This action is not allowed at the project's current step"
const NOT_ACTIVE = 'The project is not active'
/** Error responses carry only `message`, so these are matched by the exact text. */
const ERRORS: Record<string, string> = {
  [INVALID_STEP]: 'contractView.sign.errorInvalidStep',
  [NOT_ACTIVE]: 'contractView.errorNotActive',
  'Signer information must be submitted and the contract regenerated before signing':
    'contractView.sign.errorSignerInfo',
  'The signature is invalid or the agreement was not accepted': 'contractView.sign.errorSignature',
  'The place of signing is invalid or cannot be printed': 'contractView.sign.errorPlace',
  'A signing placeholder is missing in the contract PDF': 'contractView.sign.errorPlaceholder',
  'Failed to apply the signature to the contract': 'contractView.sign.errorFailed',
  'Contract not found': 'contractView.notFound',
}

type Props = {
  projectId: string
  /** False while the signer information is not in the contract PDF. */
  ready: boolean
  t: TFn
  onSigned: () => void
  /** The project moved on (wrong step / not active). */
  onStale: (message: string) => void
}

/**
 * Signature, agreement and place of signing. Rendered inside the signer information form,
 * so it has no form of its own and Enter must not submit the outer one.
 */
export function SigningControls({ projectId, ready, t, onSigned, onStale }: Props) {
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
    try {
      const result = await projectsApi.customerSign(
        projectId,
        toSignRequest(signature, agreed, place),
      )
      if (result.success) {
        // Stays locked: the contract is signed even while the screen is still reloading.
        setSigned(true)
        onSigned()
        return
      }
      setError(result.message || t('common.saveFailed'))
    } catch (err) {
      const message = axios.isAxiosError<{ message?: string }>(err)
        ? (err.response?.data?.message ?? '')
        : ''
      const text = ERRORS[message] ? t(ERRORS[message]) : message || t('common.saveFailed')
      setServerErrors(serverFieldErrors(err))
      if (message === INVALID_STEP || message === NOT_ACTIVE) onStale(text)
      else setError(text)
    } finally {
      setBusy(false)
    }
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
        {t('contractView.sign.title')}
      </h2>
      {!ready && !signed && (
        <p className="m-0 text-[12.5px] text-(--app-ink2)">{t('contractView.sign.locked')}</p>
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
          {t('contractView.sign.agree')}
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
