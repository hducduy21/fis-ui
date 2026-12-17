import type { ProjectSummaryResponse } from '../api/types'
import { ownPaid } from './projectBalance'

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
    const paid = ownPaid(project)
    if (paid < project.price) {
      return { kind: 'due', project, amount: project.price - paid }
    }
  }
  return { kind: hasPriced ? 'allPaid' : 'none' }
}
