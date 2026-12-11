import { errorCodeOf } from './authRules'
import type { TFn } from './i18n'

/**
 * Error codes of `POST /api/admin/projects/{id}/lead` with a localized message under `leadErrors.code.*`;
 * any other code (or no response) uses `leadErrors.generic`. The backend `message` is English and is
 * never shown (BUG-065).
 */
const KNOWN_LEAD_CODES = [
  'INVALID_LEAD',
  'USER_NOT_FOUND',
  'PROJECT_NOT_FOUND',
  'VALIDATION_ERROR',
  'MALFORMED_REQUEST_BODY',
  'INVALID_REQUEST_PARAMETER',
] as const

export function leadErrorMessage(err: unknown, t: TFn): string {
  const code = errorCodeOf(err)
  return code && (KNOWN_LEAD_CODES as readonly string[]).includes(code)
    ? t(`leadErrors.code.${code}`)
    : t('leadErrors.generic')
}
