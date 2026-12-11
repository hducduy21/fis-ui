import type { ProjectSummaryResponse } from '../api/types'

export type OutstandingBalance =
  | { kind: 'due'; project: ProjectSummaryResponse; amount: number }
  | { kind: 'allPaid' }
  | { kind: 'none' }

/**
 * Customer payment summary across all projects. Cancelled and unpriced projects owe nothing;
 * "allPaid" requires at least one priced project, otherwise there is simply nothing due.
 */
export function outstandingBalance(projects: ProjectSummaryResponse[]): OutstandingBalance {
  let hasPriced = false
  for (const project of projects) {
    if (project.status === 'CANCELLED' || project.price == null) continue
    hasPriced = true
    if (project.paid < project.price) {
      return { kind: 'due', project, amount: project.price - project.paid }
    }
  }
  return { kind: hasPriced ? 'allPaid' : 'none' }
}
