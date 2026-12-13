import { fieldErrorsOf } from './authRules'
import type { TFn } from './i18n'

/** Client mirror of the project/chat limits (SD-epic-1 §9); the backend is authoritative. */
export const CHAT_MAX = 5000
export const FEATURES_MAX_COUNT = 50
export const FEATURE_MAX = 255
export const BUDGET_MAX = 9999999999.99

/** `maxLength` per project field (create wizard and admin edit form). Fields not listed are unlimited here. */
export const PROJECT_FIELD_MAX: Readonly<Record<string, number>> = {
  name: 255,
  description: 10000,
  entityName: 255,
  entityEmail: 255,
  entityAddress: 500,
  entityTaxId: 50,
  entityPhone: 20,
  entityUserPosition: 255,
  entityTimezone: 64,
  currentWebsiteUrl: 2048,
  styleReferenceUrl: 2048,
  styleDescription: 5000,
  expectedUsers: 500,
  designLink: 2048,
  documentsLink: 2048,
  repoLink: 2048,
  meetingLink: 2048,
  boardLink: 2048,
}

/** `maxLength` attribute value for a field, `undefined` when there is no limit. */
export function maxLengthOf(field: string): number | undefined {
  return PROJECT_FIELD_MAX[field]
}

/** True when a budget amount is negative or above DECIMAL(12,2). */
export function isBudgetOutOfRange(amount: number | undefined): boolean {
  return amount !== undefined && (!Number.isFinite(amount) || amount < 0 || amount > BUDGET_MAX)
}

/** Wizard step (0 entity, 1 project + budget, 2 details, 3 collaboration) that holds a server-reported field. */
export function stepOfField(field: string): 0 | 1 | 2 | 3 {
  const key = baseFieldKey(field)
  if (key.startsWith('entity')) return 0
  if (['name', 'description', 'type', 'timeline', 'budget', 'budgetCurrency'].includes(key)) return 1
  if (key === 'contractType' || key === 'nda') return 3
  return 2
}

/** Server field key without a list index: `features[3]` -> `features`. */
export function baseFieldKey(field: string): string {
  return field.replace(/\[\d+\]/g, '')
}

/** Wizard fields with a localized server-validation message under `projectErrors.field.*` (BUG-062). */
export const WIZARD_ERROR_FIELDS = [
  'entityType', 'entityName', 'entityAddress', 'entityPhone', 'entityEmail', 'entityTaxId', 'entityTimezone', 'entityUserPosition',
  'name', 'description', 'timeline', 'type', 'budget', 'budgetCurrency',
  'currentWebsiteUrl', 'styleDescription', 'styleReferenceUrl', 'features', 'expectedUsers', 'contractType',
] as const

/**
 * Server `fieldErrors` reasons are English backend text; show a localized message per field instead
 * (unknown fields get `projectErrors.field.generic`). Keys are normalized (`features[2]` -> `features`)
 * so they match the wizard inputs for aria linking.
 */
export function localizeProjectFieldErrors(fieldErrors: Readonly<Record<string, string>>, t: TFn): Record<string, string> {
  const out: Record<string, string> = {}
  for (const raw of Object.keys(fieldErrors)) {
    const key = baseFieldKey(raw)
    if (out[key]) continue
    out[key] = (WIZARD_ERROR_FIELDS as readonly string[]).includes(key)
      ? t(`projectErrors.field.${key}`)
      : t('projectErrors.field.generic')
  }
  return out
}

/** Trimmed, non-blank, capped feature list: the server rejects blank items (400) and more than 50. */
export function cleanFeatures(features: readonly string[]): string[] {
  return features.map((f) => f.trim()).filter((f) => f.length > 0).slice(0, FEATURES_MAX_COUNT)
}

/** One `field: reason` line per server field error (keys are JSON names, e.g. `links.designLink`, `features`). */
export function fieldErrorsText(fieldErrors: Readonly<Record<string, string>>): string {
  return Object.entries(fieldErrors).map(([k, v]) => `${k}: ${v}`).join('\n')
}

/** Server `fieldErrors` for a project create/update failure (empty when none). */
export const projectFieldErrors = fieldErrorsOf
