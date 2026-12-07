import axios from 'axios'
import type { ApiResult, ValidationErrorData } from '../api/types'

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
