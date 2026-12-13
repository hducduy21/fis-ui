import axios from 'axios'
import { isAccountCode } from '../api/client'

/**
 * A server answer meaning "this resource is not yours or does not exist" (TC-US11-029):
 * 403, 404, or 400 for an id that is not a valid UUID. Banned/disabled 403s are not
 * included: those end the session (US-4).
 */
export function isAccessDenied(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false
  const status = error.response?.status
  const code = (error.response?.data as { code?: unknown } | undefined)?.code
  if (status === 403) return !isAccountCode(code)
  return status === 404 || (status === 400 && code === 'INVALID_REQUEST_PARAMETER')
}
