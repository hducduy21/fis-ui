import { fieldErrorsOf } from './authRules'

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

/** Wizard step (0 entity, 1 project, 2 details) that holds a server-reported field. */
export function stepOfField(field: string): 0 | 1 | 2 {
  if (field.startsWith('entity')) return 0
  if (field === 'name' || field === 'description' || field === 'type' || field === 'timeline') return 1
  return 2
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
