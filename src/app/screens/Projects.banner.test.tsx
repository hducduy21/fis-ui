import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invoicesApi } from '../../api/invoices'
import { projectsApi } from '../../api/projects'
import type { ProjectDetailResponse, ProjectStep } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenProjectDetail } from './Projects'

vi.mock('../../api/changeRequests', () => ({
  changeRequestsApi: { list: vi.fn(async () => ({ success: true, message: '', data: [] })) },
}))
vi.mock('../../api/invoices', () => ({ invoicesApi: { list: vi.fn() } }))
vi.mock('../../api/projects', () => ({
  projectsApi: {
    get: vi.fn(),
    references: vi.fn(),
    submitPriceDecision: vi.fn(),
    contractDocuments: vi.fn(),
  },
}))
vi.mock('../../components/ChatWidgetContext', () => ({
  useChatWidget: () => ({ openProjectChat: vi.fn() }),
}))

const t = makeT('en')
const ok = <T,>(data: T) => ({ success: true, message: '', data })

function renderStep(step: ProjectStep) {
  vi.mocked(projectsApi.get).mockResolvedValue(
    ok({
      id: 'p1',
      code: 'ORV-1',
      name: 'Shop',
      status: 'ACTIVE',
      step,
      type: 'WEBSITE',
      price: 1000,
      paid: 500,
      progress: 40,
      developmentDays: 30,
    } as ProjectDetailResponse),
  )
  render(
    <MemoryRouter initialEntries={['/app/projects/p1']}>
      <Routes>
        <Route path="/app/projects/:id" element={<ScreenProjectDetail t={t} />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('project detail action banner (US-78)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(projectsApi.references).mockResolvedValue(ok([]))
    vi.mocked(projectsApi.contractDocuments).mockResolvedValue(
      ok([{ type: 'CONTRACT', status: 'FULLY_SIGNED' }]) as never,
    )
    vi.mocked(invoicesApi.list).mockResolvedValue(ok([]))
  })
  afterEach(cleanup)

  it.each([
    ['REQUIREMENT_ANALYSIS', 'projectDetail.banner.REQUIREMENT_ANALYSIS.title'],
    ['CONFIRM_PRICE_ESTIMATING', 'projectDetail.banner.CONFIRM_PRICE_ESTIMATING.title'],
    ['CONFIRM_PRICE_RE_ESTIMATE', 'projectDetail.banner.CONFIRM_PRICE_RE_ESTIMATE.title'],
  ] as [ProjectStep, string][])('%s shows a neutral banner without buttons', async (step, key) => {
    renderStep(step)
    const banner = await screen.findByTestId('action-banner')
    expect(banner.textContent).toContain(t(key))
    expect(within(banner).queryAllByRole('button')).toHaveLength(0)
    expect(within(banner).queryAllByRole('link')).toHaveLength(0)
  })

  it('waiting confirmation offers confirm and a re-estimate dialog without a reason field', async () => {
    renderStep('CONFIRM_PRICE_WAITING_CONFIRMATION')
    const banner = await screen.findByTestId('action-banner')
    expect(
      within(banner).getByRole('button', { name: t('projectDetail.action.confirmPrice') }),
    ).toBeTruthy()
    fireEvent.click(
      within(banner).getByRole('button', { name: t('projectDetail.action.reEstimate') }),
    )
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).queryByRole('textbox')).toBeNull()
    vi.mocked(projectsApi.submitPriceDecision).mockResolvedValue(ok({}) as never)
    fireEvent.click(
      within(dialog).getByRole('button', { name: t('projectDetail.reEstimateDialog.confirm') }),
    )
    await waitFor(() =>
      expect(projectsApi.submitPriceDecision).toHaveBeenCalledWith('p1', 'RE_ESTIMATE'),
    )
  })

  it('metrics show value, paid, days and signed contracts', async () => {
    renderStep('BUILD')
    expect((await screen.findByTestId('metric-days')).textContent).toBe('30 days')
    expect(screen.getByTestId('metric-paid').textContent).toContain('50%')
    await waitFor(() => expect(screen.getByTestId('metric-contracts').textContent).toBe('1'))
  })

  it('HANDOVER without a final invoice has no handover buttons', async () => {
    renderStep('HANDOVER')
    const banner = await screen.findByTestId('action-banner')
    expect(within(banner).queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryByText('Xác nhận bàn giao')).toBeNull()
  })

  it('HANDOVER with a pending final balance shows pay', async () => {
    vi.mocked(invoicesApi.list).mockResolvedValue(
      ok([{ projectCode: 'ORV-1', status: 'PENDING', kind: 'FINAL_BALANCE' }]) as never,
    )
    renderStep('HANDOVER')
    expect(await screen.findByRole('link', { name: t('projectDetail.action.pay') })).toBeTruthy()
  })
})
