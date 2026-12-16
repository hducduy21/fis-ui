import type { ProjectStage } from '../api/types'

/** Stage filter options of the admin project list (US-31); "All" is no stage. */
export const STAGE_FILTERS: readonly ProjectStage[] = ['REQUIREMENTS', 'CONFIRM', 'BUILD', 'HANDOVER']

/** Exact, case-sensitive match like the API; anything else (unknown, empty) means All. */
export function parseStageFilter(value: string | null): ProjectStage | undefined {
  return STAGE_FILTERS.find((s) => s === value)
}
