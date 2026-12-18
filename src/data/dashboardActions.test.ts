import { describe, expect, it } from 'vitest'
import type { NotificationResponse, ProjectSummaryResponse } from '../api/types'
import { deriveActionItems, pickFeatured } from './dashboardActions'

function project(over: Partial<ProjectSummaryResponse>): ProjectSummaryResponse {
  return {
    id: 'p1',
    name: 'Shop',
    step: 'BUILD',
    status: 'ACTIVE',
    progress: 10,
    price: 100,
    paid: 0,
    ...over,
  } as ProjectSummaryResponse
}

function notif(over: Partial<NotificationResponse>): NotificationResponse {
  return {
    id: 'n1',
    title: '',
    body: '',
    kind: 'PAYMENT',
    projectId: 'p1',
    projectName: 'Shop',
    read: false,
    createdAt: '2026-12-01T00:00:00Z',
    ...over,
  } as NotificationResponse
}

describe('deriveActionItems', () => {
  it('gives nothing for projects with nothing to do', () => {
    expect(deriveActionItems([project({})], [])).toEqual([])
  })

  it('links a contract awaiting signature to the contract page', () => {
    const [item] = deriveActionItems(
      [project({ step: 'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN' })],
      [],
    )
    expect(item).toMatchObject({ kind: 'sign', to: '/app/projects/p1/contract' })
  })

  it('links a price waiting for confirmation to the project', () => {
    const [item] = deriveActionItems([project({ step: 'CONFIRM_PRICE_WAITING_CONFIRMATION' })], [])
    expect(item).toMatchObject({ kind: 'confirmPrice', to: '/app/projects/p1' })
  })

  it('ignores cancelled projects', () => {
    const p = project({ step: 'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN', status: 'CANCELLED' })
    expect(deriveActionItems([p], [notif({ type: 'INVOICE_CREATED', invoiceId: 'i1' })])).toEqual(
      [],
    )
  })

  it('shows an unread invoice notice once and links to Payments', () => {
    const list = [
      notif({ id: 'a', type: 'INVOICE_CREATED', invoiceId: 'i1' }),
      notif({ id: 'b', type: 'INVOICE_DUE_SOON', invoiceId: 'i1' }),
    ]
    const items = deriveActionItems([project({})], list)
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({ kind: 'payInvoice', to: '/app/payments' })
  })

  it('drops an invoice that has a payment notice, and read notices', () => {
    const list = [
      notif({ id: 'a', type: 'INVOICE_CREATED', invoiceId: 'i1' }),
      notif({ id: 'b', type: 'PAYMENT_RECEIVED', invoiceId: 'i1', read: true }),
      notif({ id: 'c', type: 'INVOICE_CREATED', invoiceId: 'i2', read: true }),
    ]
    expect(deriveActionItems([project({})], list)).toEqual([])
  })

  it('links an unread appendix notice to its change request', () => {
    const n = notif({ type: 'CR_APPENDIX_READY', params: { changeRequestId: 'c9' } })
    const [item] = deriveActionItems([project({})], [n])
    expect(item).toMatchObject({
      kind: 'signAppendix',
      to: '/app/projects/p1/change-requests/c9',
    })
  })
})

describe('pickFeatured', () => {
  it('prefers a project with an action item, else the first', () => {
    const a = project({ id: 'a', name: 'A' })
    const b = project({ id: 'b', name: 'B', step: 'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN' })
    expect(pickFeatured([a, b], deriveActionItems([a, b], []))?.id).toBe('b')
    expect(pickFeatured([a, b], [])?.id).toBe('a')
    expect(pickFeatured([], [])).toBeUndefined()
  })
})
