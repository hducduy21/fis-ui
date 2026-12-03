import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../../../api/admin'
import type { AdminDashboardResponse } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { formatVND } from '../../../data/utils'
import { ScreenAdminDashboard } from './Dashboard'

vi.mock('../../../api/admin', () => ({ adminApi: { dashboard: vi.fn() } }))
vi.mock('../../../auth/AuthContext', () => ({
  useAuth: () => ({ session: { fullName: 'Admin' } }),
}))

const data: AdminDashboardResponse = {
  collectedAmount: 400,
  totalValue: 1000,
  outstandingAmount: 600,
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
      await screen.findByText(t('admin.dash.summary', { n: 7, amt: formatVND(600) })),
    ).toBeTruthy()
    expect(screen.getByText(t('admin.dash.kpi_attention_sub', { n: 7 }))).toBeTruthy()
    expect(screen.getByText(t('admin.dash.kpi_collected_sub', { n: formatVND(1000) }))).toBeTruthy()
    expect(container.textContent).not.toMatch(/\{\w+\}/)
  })
})
