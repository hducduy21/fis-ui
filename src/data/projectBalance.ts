import type { ProjectSummaryResponse } from '../api/types'

type Paid = Pick<ProjectSummaryResponse, 'paid' | 'crPaid'>

/** What was paid towards the project's own price: CR deposits are in `paid` but not part of it. */
export function ownPaid({ paid, crPaid }: Paid): number {
  return Math.max((paid ?? 0) - (crPaid ?? 0), 0)
}

/** Payment progress against the price, 0..100; 0 when unpriced. */
export function paidPercent(project: Paid & { price: number | null }): number {
  if (!project.price) return 0
  return Math.min((ownPaid(project) / project.price) * 100, 100)
}
