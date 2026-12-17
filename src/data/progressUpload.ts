import axios from 'axios'
import type { ProgressFieldError } from '../api/types'
import type { TFn } from './i18n'

export const PROGRESS_MAX_BYTES = 2 * 1024 * 1024

export interface UploadFailure {
  text: string
  /** Entries of `INVALID_PROGRESS_DATA`, by JSON path. */
  errors: ProgressFieldError[]
}

const KNOWN = ['NO_FILES_PROVIDED', 'FILE_TOO_LARGE', 'PROJECT_CANCELLED']

export function fileCheck(file: File, t: TFn): UploadFailure | null {
  if (file.size === 0) {
    return { text: t('progressUpload.errors.NO_FILES_PROVIDED'), errors: [] }
  }
  if (file.size > PROGRESS_MAX_BYTES) {
    return { text: t('progressUpload.errors.FILE_TOO_LARGE'), errors: [] }
  }
  return null
}

export function uploadFailure(err: unknown, t: TFn): UploadFailure {
  const body = axios.isAxiosError(err)
    ? (err.response?.data as
        | { code?: string; data?: { errors?: ProgressFieldError[] } | null }
        | undefined)
    : undefined
  if (body?.code === 'INVALID_PROGRESS_DATA') {
    return { text: t('progressUpload.invalid'), errors: body.data?.errors ?? [] }
  }
  const code = body?.code && KNOWN.includes(body.code) ? body.code : 'generic'
  return { text: t(`progressUpload.errors.${code}`), errors: [] }
}
