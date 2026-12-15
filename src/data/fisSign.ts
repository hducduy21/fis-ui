import type { ProjectDetailResponse } from '../api/types'
import type { TFn } from './i18n'

type FisProject = Pick<ProjectDetailResponse, 'status' | 'step' | 'identityVerificationRequestedAt'>

/** The FIS panel exists only while the contract awaits identity verification on an active project. */
export function showFisSignPanel({ status, step }: FisProject): boolean {
  return status === 'ACTIVE' && step === 'CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION'
}

/** Signing is allowed only once the customer's verification request is recorded (US-22). */
export function fisSignEnabled(project: FisProject): boolean {
  return showFisSignPanel(project) && !!project.identityVerificationRequestedAt
}

const KNOWN_CODES = [
  'INVALID_SIGNATURE',
  'IDENTITY_VERIFICATION_NOT_REQUESTED',
  'INVALID_STEP',
  'PROJECT_NOT_ACTIVE',
  'CONTRACT_NOT_FOUND',
  'SIGN_PLACEHOLDER_NOT_FOUND',
  'CONTRACT_SIGNING_FAILED',
]

/** Localized message by backend `code`; never the raw message. */
export function fisSignErrorText(code: string | undefined, t: TFn): string {
  const known = code && KNOWN_CODES.includes(code) ? code : 'generic'
  return t(`contractView.fisSign.errors.${known}`)
}

/** Codes after which the project is probably stale and should be reloaded. */
export function isStaleFisSignCode(code: string | undefined): boolean {
  return (
    code === 'INVALID_STEP' ||
    code === 'PROJECT_NOT_ACTIVE' ||
    code === 'IDENTITY_VERIFICATION_NOT_REQUESTED'
  )
}
