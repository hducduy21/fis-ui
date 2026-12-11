import axios from 'axios'
import type { ApiResult, ValidationErrorData } from '../api/types'

export type SpecKind = 'featureSpecs' | 'nonFunctional'
/** Form state of one entry: every field as a string. */
export type SpecDraft = Record<string, string>

export const SPEC_MAX_ENTRIES = 50
export const SPEC_TITLE_MAX = 255
export const SPEC_TEXT_MAX = 5000

/** The first field is the required single-line title; the others are optional multi-line texts. */
export const SPEC_FIELDS: Record<SpecKind, readonly [string, ...string[]]> = {
  featureSpecs: ['name', 'description', 'acceptance'],
  nonFunctional: ['item', 'requirement', 'testMethod'],
}

export function toDrafts(kind: SpecKind, entries: readonly object[]): SpecDraft[] {
  return entries.map((entry) => {
    const values = entry as Record<string, string | null | undefined>
    return Object.fromEntries(SPEC_FIELDS[kind].map((f) => [f, values[f] ?? '']))
  })
}

/** Keeps order and inner text; only the title is trimmed and blank optional texts become `null`. */
export function toPayload(kind: SpecKind, drafts: SpecDraft[]) {
  const [title, ...texts] = SPEC_FIELDS[kind]
  return drafts.map((draft) => ({
    [title]: draft[title].trim(),
    ...Object.fromEntries(texts.map((f) => [f, draft[f] || null])),
  }))
}

export type SpecError = { code: 'required' } | { code: 'tooLong'; max: number }

/** Mirrors the API limits; keyed like the server's `fieldErrors`, e.g. `featureSpecs[2].name`. */
export function validateSpecs(kind: SpecKind, drafts: SpecDraft[]): Record<string, SpecError> {
  const [title, ...texts] = SPEC_FIELDS[kind]
  const errors: Record<string, SpecError> = {}
  drafts.forEach((draft, i) => {
    const name = draft[title].trim()
    if (!name) errors[`${kind}[${i}].${title}`] = { code: 'required' }
    else if (name.length > SPEC_TITLE_MAX)
      errors[`${kind}[${i}].${title}`] = { code: 'tooLong', max: SPEC_TITLE_MAX }
    for (const f of texts) {
      if (draft[f].length > SPEC_TEXT_MAX)
        errors[`${kind}[${i}].${f}`] = { code: 'tooLong', max: SPEC_TEXT_MAX }
    }
  })
  return errors
}

/** `data.fieldErrors` of a 400 response, or an empty object. */
export function serverFieldErrors(err: unknown): Record<string, string> {
  if (!axios.isAxiosError<ApiResult<ValidationErrorData>>(err)) return {}
  return err.response?.data?.data?.fieldErrors ?? {}
}
