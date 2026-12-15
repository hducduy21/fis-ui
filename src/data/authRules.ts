import axios from 'axios'
import type { ApiResult, ValidationErrorData } from '../api/types'
import type { TFn } from './i18n'

/** Client mirror of the server limits (SD-epic-1 §9); the backend is authoritative. */
export const REGISTER_PASSWORD_MIN = 8
export const PASSWORD_MAX = 72
export const TEXT_MAX = 255
/** Same pattern as the backend; the HTML `pattern` attribute is anchored implicitly. */
export const PHONE_INPUT_PATTERN = '\\+?[0-9 .\\-]{8,20}'

/** Register password rule: 8 to 72 characters. Login keeps no minimum. */
export function registerPasswordError(password: string): 'tooShort' | 'tooLong' | null {
  if (password.length < REGISTER_PASSWORD_MIN) return 'tooShort'
  if (password.length > PASSWORD_MAX) return 'tooLong'
  return null
}

/** `data.fieldErrors` of a 400 `VALIDATION_ERROR` response, or an empty object. */
export function fieldErrorsOf(err: unknown): Record<string, string> {
  if (!axios.isAxiosError<ApiResult<ValidationErrorData>>(err)) return {}
  return err.response?.data?.data?.fieldErrors ?? {}
}

/** Account phone rule (register/profile), same as the backend `^\+?[0-9 .-]{8,20}$` (BUG-053). */
const ACCOUNT_PHONE_RE = /^\+?[0-9 .-]{8,20}$/
export function isValidAccountPhone(phone: string): boolean {
  return ACCOUNT_PHONE_RE.test(phone)
}

/** Needs a dot in the domain: `a@b` is rejected (decisions 2026-12-13), unlike `type="email"`. */
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/
export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim())
}

/** `code` of an axios error response body, if any. */
export function errorCodeOf(err: unknown): string | undefined {
  if (!axios.isAxiosError(err)) return undefined
  const code = (err.response?.data as { code?: unknown } | undefined)?.code
  return typeof code === 'string' ? code : undefined
}

/** Server codes with a localized message under `authErrors.code.*`; others use `authErrors.generic` (BUG-056). */
const KNOWN_AUTH_CODES = ['INVALID_CREDENTIALS', 'VALIDATION_ERROR', 'EMAIL_ALREADY_EXISTS', 'TOO_MANY_LOGIN_ATTEMPTS', 'PRIVACY_POLICY_NOT_ACCEPTED'] as const

export function authErrorMessage(code: string | undefined, t: TFn): string {
  return code && (KNOWN_AUTH_CODES as readonly string[]).includes(code)
    ? t(`authErrors.code.${code}`)
    : t('authErrors.generic')
}

/** Account fields with a localized server-validation message under `authErrors.field.*`. */
const KNOWN_FIELDS = ['fullName', 'email', 'password', 'phone', 'companyName', 'displayTitle'] as const

/**
 * Server `fieldErrors` reasons are English backend text; show a localized message per field
 * instead (unknown fields get `authErrors.field.generic`). Keys are kept for aria linking.
 */
export function localizeFieldErrors(fieldErrors: Record<string, string>, t: TFn): Record<string, string> {
  const out: Record<string, string> = {}
  for (const key of Object.keys(fieldErrors)) {
    out[key] = (KNOWN_FIELDS as readonly string[]).includes(key) ? t(`authErrors.field.${key}`) : t('authErrors.field.generic')
  }
  return out
}
