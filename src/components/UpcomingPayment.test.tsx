import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { ProjectSummaryResponse } from '../api/types'
import { makeT } from '../data/i18n'
import { formatVND } from '../data/utils'
import { UpcomingPayment } from './UpcomingPayment'

const t = makeT('vi')

function project(over: Partial<ProjectSummaryResponse>): ProjectSummaryResponse {
  return {
    id: 'p',
    name: 'P',
    status: 'ACTIVE',
    price: null,
    paid: 0,
    dueDate: null,
    ...over,
  } as ProjectSummaryResponse
}

afterEach(cleanup)

describe('UpcomingPayment (BUG-010)', () => {
  it('shows the balance of another project when the first one has no price yet', () => {
    const { container } = render(
      <UpcomingPayment
        t={t}
        projects={[project({ id: 'a' }), project({ id: 'b', name: 'Shop', price: 1000 })]}
      />,
    )
    expect(screen.queryByText(t('common.allPaid'))).toBeNull()
    expect(container.textContent).toContain('Shop')
    expect(container.textContent).toContain(formatVND(1000))
  })

  it('does not claim "all paid" when nothing is priced', () => {
    render(<UpcomingPayment t={t} projects={[project({})]} />)
    expect(screen.queryByText(t('common.allPaid'))).toBeNull()
    expect(screen.getByText(t('pay.noUpcoming'))).toBeTruthy()
  })

  it('ignores cancelled projects', () => {
    render(<UpcomingPayment t={t} projects={[project({ status: 'CANCELLED', price: 1000 })]} />)
    expect(screen.getByText(t('pay.noUpcoming'))).toBeTruthy()
  })

  it('shows "all paid" when every priced project is settled', () => {
    render(<UpcomingPayment t={t} projects={[project({ price: 1000, paid: 1000 }), project({})]} />)
    expect(screen.getByText(t('common.allPaid'))).toBeTruthy()
  })
})
