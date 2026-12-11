import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../../../api/admin'
import type { AdminDashboardResponse } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { ScreenAdminDashboard } from './Dashboard'

vi.mock('../../../api/admin', () => ({ adminApi: { dashboard: vi.fn() } }))
vi.mock('../../../auth/AuthContext', () => ({
  useAuth: () => ({ session: { fullName: 'Admin' } }),
}))

const data: AdminDashboardResponse = {
  collectedAmount: 400,
  totalValue: 1000,
  outstandingAmount: 600,
  byCurrency: { VND: { collectedAmount: 400, totalValue: 1000, outstandingAmount: 600 } },
  activeProjectCount: 2,
  totalProjectCount: 3,
  attentionCount: 0,
  reviewCount: 7,
  clientCount: 5,
  activeClientCount: 4,
  pipelineCounts: {},
  needsAttention: [],
  recentActivity: [],
}

afterEach(cleanup)

describe('ScreenAdminDashboard (BUG-009)', () => {
  it.each(['vi', 'en'] as const)('interpolates the contract fields (%s)', async (lang) => {
    vi.mocked(adminApi.dashboard).mockResolvedValue({ success: true, data, message: '' } as never)
    const t = makeT(lang)
    const { container } = render(
      <MemoryRouter>
        <ScreenAdminDashboard t={t} />
      </MemoryRouter>,
    )

    expect(
      await screen.findByText(t('admin.dash.summary', { n: 7, amt: '600 VND' })),
    ).toBeTruthy()
    expect(screen.getByText(t('admin.dash.kpi_attention_sub', { n: 7 }))).toBeTruthy()
    expect(screen.getByText(t('admin.dash.kpi_collected_sub', { n: '1.000 VND' }))).toBeTruthy()
    expect(container.textContent).not.toMatch(/\{\w+\}/)
  })
})

describe('ScreenAdminDashboard totals per currency', () => {
  async function show(response: Partial<AdminDashboardResponse>) {
    vi.mocked(adminApi.dashboard).mockResolvedValue({
      success: true,
      data: { ...data, ...response },
      message: '',
    })
    const t = makeT('en')
    const view = render(
      <MemoryRouter>
        <ScreenAdminDashboard t={t} />
      </MemoryRouter>,
    )
    await screen.findByText(t('admin.dash.revenue_title'))
    return view
  }

  it('shows VND only', async () => {
    const { container } = await show({})
    expect(screen.getByRole('region', { name: 'VND' })).toBeTruthy()
    expect(container.textContent).not.toContain('USD')
  })

  it('shows VND and USD separately, VND first, ignoring the scalar fields', async () => {
    await show({
      collectedAmount: 999,
      byCurrency: {
        USD: { collectedAmount: 10.5, totalValue: 2000, outstandingAmount: 1989.5 },
        VND: { collectedAmount: 400, totalValue: 1000, outstandingAmount: 600 },
      },
    })
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual([
      'VND',
      'USD',
    ])
    expect(screen.getByRole('region', { name: 'USD' }).textContent).toContain('1.989,50 USD')
    expect(screen.queryByText(/999/)).toBeNull()
  })

  it('shows zero VND when there is no data', async () => {
    await show({ byCurrency: {} })
    expect(screen.getByRole('region', { name: 'VND' }).textContent).toContain('0 VND')
  })

  it('shows the error with a retry action', async () => {
    vi.mocked(adminApi.dashboard).mockRejectedValue({ response: { data: { message: 'Boom' } } })
    render(
      <MemoryRouter>
        <ScreenAdminDashboard t={makeT('en')} />
      </MemoryRouter>,
    )
    expect((await screen.findByRole('alert')).textContent).toContain('Boom')
    expect(screen.getByRole('button', { name: makeT('en')('common.retry') })).toBeTruthy()
  })
})
