import type { ChangeRequestDetail } from '../api/types'
import { errorCodeOf } from './authRules'
import type { TFn } from './i18n'

/** Client mirror of the step guards of the CR actions (SD-epic-4 §3); the server is authoritative. */
export const CR_REASON_MAX = 1000

export function canStartAnalysis({ step }: Pick<ChangeRequestDetail, 'step'>): boolean {
  return step === 'REQUIREMENT_ANALYSIS'
}

/** Only before the first price is sent. */
export function canReject({ step }: Pick<ChangeRequestDetail, 'step'>): boolean {
  return step === 'REQUIREMENT_ANALYSIS' || step === 'CONFIRM_PRICE_ESTIMATING'
}

/** Until the appendix is signed by both parties; the status guard is applied by the caller. */
export function canWithdraw({ step }: Pick<ChangeRequestDetail, 'step'>): boolean {
  return step !== 'CONFIRM_CONTRACT_SIGNED'
}

const ACTION_CODES = [
  'VALIDATION_ERROR',
  'INVALID_STEP',
  'CHANGE_REQUEST_CLOSED',
  'PROJECT_CANCELLED',
]

/** These mean the CR changed since it was loaded: reload it. */
const STALE_CODES = ['INVALID_STEP', 'CHANGE_REQUEST_CLOSED', 'PROJECT_CANCELLED']

/** Localized message for a failed CR action, by `code`; the backend text is never shown. */
export function crActionError(err: unknown, t: TFn): string {
  const code = errorCodeOf(err)
  return t(`cr.actions.errors.${code && ACTION_CODES.includes(code) ? code : 'generic'}`)
}

export function isStaleCrError(err: unknown): boolean {
  const code = errorCodeOf(err)
  return !!code && STALE_CODES.includes(code)
}
