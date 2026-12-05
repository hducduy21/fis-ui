import type { AdminUpdateProjectRequest } from '../api/types'
import type { TFn } from './i18n'

/** Fields of the admin PATCH that are frozen once `contractDataLocked` is true (US-40). */
const LOCKED_FIELDS: ReadonlySet<string> = new Set<keyof AdminUpdateProjectRequest>([
  'name',
  'type',
  'description',
  'entityType',
  'entityName',
  'entityUserPosition',
  'entityPhone',
  'entityEmail',
  'entityAddress',
  'entityTaxId',
  'entityTimezone',
  'currentWebsiteUrl',
  'styleDescription',
  'expectedUsers',
  'nda',
  'features',
  'featureSpecs',
  'nonFunctional',
])

export const isContractField = (key: string): boolean => LOCKED_FIELDS.has(key)

export const CONTRACT_LOCKED_MESSAGE =
  'Contract data cannot be changed after the price has been confirmed'

/** Error responses carry only `message`, so these are matched by the exact text. */
const ERRORS: Record<string, string> = {
  [CONTRACT_LOCKED_MESSAGE]: 'contractLock.errorLocked',
  'Development days are required and must be a whole number from 1 to 3650':
    'contractLock.errorDays',
}

/** Localized text for a known US-40 error, otherwise null. */
export function contractLockErrorText(message: string | null | undefined, t: TFn): string | null {
  const key = message ? ERRORS[message] : undefined
  return key ? t(key) : null
}

/** A whole number of days from 1 to 3650, otherwise null. */
export function parseDevelopmentDays(text: string): number | null {
  if (!/^\d+$/.test(text.trim())) return null
  const days = Number(text.trim())
  return days >= 1 && days <= 3650 ? days : null
}
