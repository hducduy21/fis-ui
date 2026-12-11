import axios from 'axios'
import type { ApiResult, ValidationErrorData } from '../api/types'

export const ENTITY_POSITION_MAX = 255

/** The backend trims before checking the length, so do the same. */
export function isEntityPositionTooLong(value: string): boolean {
  return value.trim().length > ENTITY_POSITION_MAX
}

/** The server's message for `entityUserPosition` in a 400 `VALIDATION_ERROR`, if there is one. */
export function entityPositionServerError(err: unknown): string | null {
  if (!axios.isAxiosError<ApiResult<ValidationErrorData>>(err)) return null
  return err.response?.data?.data?.fieldErrors?.entityUserPosition ?? null
}
