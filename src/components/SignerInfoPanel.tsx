import { useId, useState, type ReactNode } from 'react'
import axios from 'axios'
import { projectsApi } from '../api/projects'
import type { ContractInfo, ContractSignerIdType } from '../api/types'
import type { TFn } from '../data/i18n'
import { serverFieldErrors } from '../data/projectSpecs'
import {
  SIGNER_ID_TYPES,
  SIGNER_MAX,
  isSignerInfoReady,
  trimSigner,
  validateSigner,
  type SignerField,
  type SignerForm,
} from '../data/signerInfo'

const INVALID_STEP = "This action is not allowed at the project's current step"
const NOT_ACTIVE = 'The project is not active'
/** Error responses carry only `message`, so these are matched by the exact text. */
const ERRORS: Record<string, string> = {
  [INVALID_STEP]: 'contractView.errorInvalidStep',
  [NOT_ACTIVE]: 'contractView.errorNotActive',
  'Failed to generate the contract': 'contractView.errorGeneration',
  'The contract template (reports/contract.jrxml) is missing': 'contractView.errorGeneration',
  'Contract not found': 'contractView.notFound',
  'Invalid signer information': 'contractView.errorInvalid',
}

const inputClass =
  'box-border w-full rounded-lg border border-(--app-border) bg-(--app-bg) px-3 py-2 text-[13.5px] text-(--app-ink) aria-invalid:border-red-600 disabled:opacity-60'

type Props = {
  projectId: string
  contract: ContractInfo | null | undefined
  initial: SignerForm
  t: TFn
  onRegenerated: () => void
  /** The project moved on (wrong step / not active); the panel may be removed by the reload. */
  onStale: (message: string) => void
  /** Slot for the signing controls (US-21); `ready` is false while edits are not in the PDF. */
  children?: (ready: boolean) => ReactNode
}

/** Owner's signer information next to the contract, with "Regenerate". */
export function SignerInfoPanel({
  projectId,
  contract,
  initial,
  t,
  onRegenerated,
  onStale,
  children,
}: Props) {
  const id = useId()
  const [form, setForm] = useState<SignerForm>(initial)
  const [touched, setTouched] = useState<Partial<Record<SignerField, boolean>>>({})
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const errors = validateSigner(form)
  const valid = Object.keys(errors).length === 0
  const ready = !busy && isSignerInfoReady(contract, form)

  function set(field: SignerField, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setTouched((prev) => ({ ...prev, [field]: true }))
    setServerErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      // The ID number rule depends on the type.
      if (field === 'idType') delete next.idNumber
      return next
    })
  }

  async function regenerate() {
    if (busy || !valid) return
    setBusy(true)
    setError('')
    setServerErrors({})
    const values = trimSigner(form)
    try {
      const result = await projectsApi.regenerateContract(projectId, values)
      if (result.success) {
        setForm(values)
        onRegenerated()
      } else {
        setError(result.message || t('contractView.errorGeneration'))
      }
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
  }

  function errorOf(field: SignerField): string {
    if (serverErrors[field]) return serverErrors[field]
    const code = errors[field]
    // Missing values are only reported after editing; wrong prefilled values immediately.
    if (!code || (code === 'required' && !touched[field])) return ''
    return t(`contractView.error.${code}`)
  }

  function field(name: SignerField, control: (props: ControlProps) => ReactNode, hint?: string) {
    const message = errorOf(name)
    const controlId = `${id}-${name}`
    const describedBy = [hint && `${controlId}-hint`, message && `${controlId}-error`]
      .filter(Boolean)
      .join(' ')
    return (
      <div>
        <label
          htmlFor={controlId}
          className="mb-1 block text-[12px] font-semibold text-(--app-ink2)"
        >
          {t(`contractView.field.${name}`)} *
        </label>
        {control({
          id: controlId,
          className: inputClass,
          required: true,
          disabled: busy,
          'aria-invalid': !!message,
          'aria-describedby': describedBy || undefined,
        })}
        {hint && (
          <div id={`${controlId}-hint`} className="mt-1 text-[12px] text-(--app-ink2)">
            {hint}
          </div>
        )}
        {message && (
          <div id={`${controlId}-error`} role="alert" className="mt-1 text-[12.5px] text-red-600">
            {message}
          </div>
        )}
      </div>
    )
  }

  function textField(
    name: Exclude<SignerField, 'idType' | 'address'>,
    options: { type?: string; autoComplete: string; maxLength?: number; hint?: string },
  ) {
    const { hint, ...attrs } = options
    return field(
      name,
      (props) => (
        <input
          {...props}
          {...attrs}
          value={form[name]}
          onChange={(e) => set(name, e.target.value)}
        />
      ),
      hint,
    )
  }

  return (
    <form
      noValidate
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-3 rounded-xl border border-(--app-border) bg-(--app-surface) p-5"
      onSubmit={(e) => {
        e.preventDefault()
        void regenerate()
      }}
    >
      <div>
        <h2 id={`${id}-title`} className="m-0 text-sm font-semibold text-(--app-ink)">
          {t('contractView.panelTitle')}
        </h2>
        <p className="m-0 mt-1 text-[12.5px] text-(--app-ink2)">{t('contractView.panelHint')}</p>
      </div>
      {textField('name', { autoComplete: 'name', maxLength: SIGNER_MAX.name })}
      {field('idType', (props) => (
        <select
          {...props}
          value={form.idType}
          onChange={(e) => set('idType', e.target.value as ContractSignerIdType)}
        >
          {SIGNER_ID_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`contractView.idType.${type}`)}
            </option>
          ))}
        </select>
      ))}
      {textField('idNumber', {
        autoComplete: 'off',
        hint: t(`contractView.idHint.${form.idType}`),
      })}
      {textField('phone', { type: 'tel', autoComplete: 'tel' })}
      {textField('email', { type: 'email', autoComplete: 'email', maxLength: SIGNER_MAX.email })}
      {field('address', (props) => (
        <textarea
          {...props}
          rows={3}
          autoComplete="street-address"
          maxLength={SIGNER_MAX.address}
          value={form.address}
          onChange={(e) => set('address', e.target.value)}
        />
      ))}
      {error && (
        <div role="alert" className="text-[12.5px] text-red-600">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={busy || !valid}
        className="cursor-pointer rounded-[7px] border-0 bg-(--blue-600) px-3 py-2 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? t('contractView.regenerating') : t('contractView.regenerate')}
      </button>
      <div role="status" className="text-[12.5px] text-(--app-ink2)">
        {ready ? t('contractView.ready') : t('contractView.notReady')}
      </div>
      {children?.(ready)}
    </form>
  )
}

type ControlProps = {
  id: string
  className: string
  required: boolean
  disabled: boolean
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}
