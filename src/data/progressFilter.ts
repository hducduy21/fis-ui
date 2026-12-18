import type { ProgressTask } from '../api/types'

/** `all`, `contract` (tasks without a `crCode`) or a CR code. */
export type ScopeFilter = string

export const ALL = 'all'
export const CONTRACT = 'contract'

export function matchesScope(task: Pick<ProgressTask, 'crCode'>, scope: ScopeFilter): boolean {
  if (scope === ALL) return true
  if (scope === CONTRACT) return !task.crCode
  return task.crCode === scope
}

/** The CR codes the tasks mention, in first-seen order. */
export function crCodesOf(tasks: Pick<ProgressTask, 'crCode'>[]): string[] {
  return [...new Set(tasks.flatMap((task) => (task.crCode ? [task.crCode] : [])))]
}
