import type { NotificationResponse, ProjectSummaryResponse } from '../api/types'
import { notificationTarget } from './notificationTarget'

export type ActionKind = 'confirmPrice' | 'sign' | 'payInvoice' | 'signAppendix'

export interface ActionItem {
  id: string
  kind: ActionKind
  projectId: string
  projectName: string
  /** App path the item links to. */
  to: string
  /** Source notification of invoice / appendix items; its text is the item's description. */
  source: NotificationResponse | null
}

const INVOICE_OPEN = new Set(['INVOICE_CREATED', 'INVOICE_DUE_SOON', 'INVOICE_OVERDUE'])

/**
 * "Needs your attention" items of the customer dashboard (US-75, G13). Only data the dashboard
 * already loads is used: the project list (price to confirm, contract to sign) and the
 * notification list (unread invoice and CR appendix notices, hidden once the invoice is paid).
 */
export function deriveActionItems(
  projects: ProjectSummaryResponse[],
  notifications: NotificationResponse[],
): ActionItem[] {
  const items: ActionItem[] = []
  const live = new Map(projects.filter((p) => p.status === 'ACTIVE').map((p) => [p.id, p]))

  for (const p of live.values()) {
    if (p.step === 'CONFIRM_PRICE_WAITING_CONFIRMATION') {
      items.push({
        id: `price-${p.id}`,
        kind: 'confirmPrice',
        projectId: p.id,
        projectName: p.name,
        to: `/app/projects/${p.id}`,
        source: null,
      })
    } else if (p.step === 'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN') {
      items.push({
        id: `sign-${p.id}`,
        kind: 'sign',
        projectId: p.id,
        projectName: p.name,
        to: `/app/projects/${p.id}/contract`,
        source: null,
      })
    }
  }

  const paid = new Set(
    notifications
      .filter((n) => n.type === 'PAYMENT_RECEIVED' && n.invoiceId)
      .map((n) => n.invoiceId),
  )
  const seen = new Set<string>()
  for (const n of notifications) {
    if (n.read || !n.type || !n.projectId) continue
    const project = live.get(n.projectId)
    if (!project) continue
    if (INVOICE_OPEN.has(n.type)) {
      const key = n.invoiceId ?? n.id
      if ((n.invoiceId && paid.has(n.invoiceId)) || seen.has(`inv-${key}`)) continue
      seen.add(`inv-${key}`)
      items.push({
        id: `inv-${key}`,
        kind: 'payInvoice',
        projectId: project.id,
        projectName: project.name,
        to: '/app/payments',
        source: n,
      })
    } else if (n.type === 'CR_APPENDIX_READY') {
      const key = n.params?.changeRequestId ?? n.id
      if (seen.has(`cr-${key}`)) continue
      seen.add(`cr-${key}`)
      items.push({
        id: `cr-${key}`,
        kind: 'signAppendix',
        projectId: project.id,
        projectName: project.name,
        to: notificationTarget(n, 'app') ?? `/app/projects/${project.id}`,
        source: n,
      })
    }
  }
  return items
}

/** The project the featured card shows: the first with an action item, else the first one. */
export function pickFeatured(
  projects: ProjectSummaryResponse[],
  items: ActionItem[],
): ProjectSummaryResponse | undefined {
  const withItem = new Set(items.map((i) => i.projectId))
  return projects.find((p) => withItem.has(p.id)) ?? projects[0]
}
