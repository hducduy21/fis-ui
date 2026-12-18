import { changeRequestsApi } from '../../api/changeRequests'
import type { CustomerSignRequest } from '../../api/types'
import { errorCodeOf } from '../../data/authRules'
import { isStaleCrError } from '../../data/changeRequestActions'
import { serverFieldErrors } from '../../data/projectSpecs'
import { SigningForm, type SignOutcome } from '../SigningForm'
import type { CrActionProps } from './useCrAction'

const CODES = [
  'INVALID_SIGNATURE',
  'INVALID_SIGN_PLACE',
  'SIGN_PLACEHOLDER_NOT_FOUND',
  'APPENDIX_NOT_FOUND',
  'CONTRACT_SIGNING_FAILED',
]

/** Owner: sign the appendix (US-28). No signer information step, it comes from the project contract. */
export function AppendixSigning({
  cr,
  t,
  reloading,
  viewable,
  onStart,
  onUpdated,
  onError,
  onSigned,
}: CrActionProps & { viewable: boolean; onSigned?: () => void }) {
  async function submit(request: CustomerSignRequest): Promise<SignOutcome> {
    onStart()
    try {
      const { data } = await changeRequestsApi.customerSign(cr.id, request)
      if (!data) return { ok: false, error: t('cr.sign.errors.generic') }
      onUpdated(data)
      onSigned?.()
      return { ok: true }
    } catch (err) {
      // The CR moved on: the screen shows the reason and reloads, which removes this panel.
      if (isStaleCrError(err)) {
        onError(err)
        return { ok: false }
      }
      const code = errorCodeOf(err)
      const text = t(`cr.sign.errors.${code && CODES.includes(code) ? code : 'generic'}`)
      if (code === 'INVALID_SIGN_PLACE') return { ok: false, fieldErrors: { signPlace: text } }
      if (code === 'INVALID_SIGNATURE') {
        const field = serverFieldErrors(err).agreed ? 'agreed' : 'signatureImage'
        return { ok: false, fieldErrors: { [field]: text } }
      }
      return { ok: false, error: text }
    }
  }

  return (
    <SigningForm
      ready={viewable && !reloading}
      title={t('cr.sign.title')}
      submitLabel={t('cr.sign.title')}
      hideTitle
      agreeLabel={t('cr.sign.agree')}
      t={t}
      onSubmit={submit}
    />
  )
}
