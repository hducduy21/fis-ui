import type { ProjectStatus, ProjectStep, ProjectStage } from '../api/types'
import type { PillTone } from '../components/ui'

/** Fixed step -> i18n key map for the "next action" column of the projects list (US-76, G14). */
const NEXT_ACTION_KEY: Record<ProjectStep, string> = {
  REQUIREMENT_ANALYSIS: 'projects.next.REQUIREMENT_ANALYSIS',
  CONFIRM_PRICE_ESTIMATING: 'projects.next.CONFIRM_PRICE_ESTIMATING',
  CONFIRM_PRICE_WAITING_CONFIRMATION: 'projects.next.CONFIRM_PRICE_WAITING_CONFIRMATION',
  CONFIRM_PRICE_CONFIRMED: 'projects.next.CONFIRM_PRICE_CONFIRMED',
  CONFIRM_PRICE_RE_ESTIMATE: 'projects.next.CONFIRM_PRICE_RE_ESTIMATE',
  CONFIRM_CONTRACT_GENERATING: 'projects.next.CONFIRM_CONTRACT_GENERATING',
  CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN: 'projects.next.CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN',
  CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION:
    'projects.next.CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION',
  CONFIRM_CONTRACT_AWAITING_ORIVO_SIGN: 'projects.next.CONFIRM_CONTRACT_AWAITING_ORIVO_SIGN',
  CONFIRM_CONTRACT_SIGNED: 'projects.next.CONFIRM_CONTRACT_SIGNED',
  BUILD: 'projects.next.BUILD',
  HANDOVER: 'projects.next.HANDOVER',
}

/** Steps where the customer is the one who has to act. */
const CUSTOMER_STEPS: ReadonlySet<ProjectStep> = new Set<ProjectStep>([
  'CONFIRM_PRICE_WAITING_CONFIRMATION',
  'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN',
  'CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION',
  'HANDOVER',
])

export interface NextAction {
  /** i18n key, or null when nothing is left to do (completed/cancelled). */
  key: string | null
  /** True when the customer has to act (highlighted). */
  byCustomer: boolean
}

/** An unknown future step has no text (null key) rather than a wrong one. */
export function nextActionOf(step: ProjectStep, status: ProjectStatus): NextAction {
  if (status !== 'ACTIVE') return { key: null, byCustomer: false }
  return { key: NEXT_ACTION_KEY[step] ?? null, byCustomer: CUSTOMER_STEPS.has(step) }
}

export const STAGE_TONE: Record<ProjectStage, PillTone> = {
  REQUIREMENTS: 'violet',
  CONFIRM: 'amber',
  BUILD: 'blue',
  HANDOVER: 'green',
}

export type ProjectFilter = 'all' | 'active' | 'done'

export function filterProjects<T extends { status: ProjectStatus }>(
  list: T[],
  filter: ProjectFilter,
): T[] {
  if (filter === 'active') return list.filter((p) => p.status === 'ACTIVE')
  if (filter === 'done') return list.filter((p) => p.status === 'COMPLETED')
  return list
}

export function filterCounts(list: { status: ProjectStatus }[]): Record<ProjectFilter, number> {
  return {
    all: list.length,
    active: filterProjects(list, 'active').length,
    done: filterProjects(list, 'done').length,
  }
}
