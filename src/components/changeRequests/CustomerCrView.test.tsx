import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { changeRequestsApi } from '../../api/changeRequests'
import type { ChangeRequestDetail } from '../../api/types'
import { ScreenChangeRequestDetail } from '../../app/screens/ChangeRequestDetail'
import { makeT } from '../../data/i18n'

vi.mock('../../api/changeRequests', () => ({
  changeRequestsApi: { get: vi.fn(), attachment: vi.fn() },
}))

const t = makeT('en')
const base: ChangeRequestDetail = {
  id: 'c1',
  projectId: 'p1',
  projectCode: 'PRJ-1',
  projectName: 'Shop',
  code: 'CR-01',
  title: 'Export to Excel',
  description: 'desc',
  step: 'CONFIRM_PRICE_WAITING_CONFIRMATION',
  status: 'ACTIVE',
  currency: 'VND',
  price: 5000000,
  deposit: 1000000,
  createdAt: '2026-12-10T08:00:00Z',
  projectCancelled: false,
  attachments: [],
}

async function show(data: Partial<ChangeRequestDetail>) {
  vi.mocked(changeRequestsApi.get).mockResolvedValue({
    success: true,
    message: '',
    data: { ...base, ...data },
  })
  render(
    <MemoryRouter initialEntries={['/app/projects/p1/change-requests/c1']}>
      <Routes>
        <Route
          path="/app/projects/:projectId/change-requests/:crId"
          element={<ScreenChangeRequestDetail t={t} area="app" />}
        />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByRole('heading', { level: 2, name: 'Export to Excel' })
}

describe('CustomerCrView (US-81)', () => {
  beforeEach(() => vi.resetAllMocks())
  afterEach(cleanup)

  it('shows the code, project link, 4-step stepper and withdraw in an allowed state', async () => {
    await show({})
    expect(screen.getByText('CR-01')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'PRJ-1 · Shop' }).getAttribute('href')).toBe(
      '/app/projects/p1',
    )
    const steps = screen.getByRole('list', { name: t('changeRequest.stepperLabel') })
    expect(steps.querySelectorAll('li')).toHaveLength(4)
    expect(steps.querySelector('[aria-current="step"]')?.textContent).toContain(t('stage.confirm'))
    expect(screen.getByRole('button', { name: t('cr.actions.withdraw') })).toBeTruthy()
    expect(screen.getByRole('button', { name: t('cr.actions.confirm') })).toBeTruthy()
    expect(screen.getByRole('button', { name: t('cr.actions.reEstimate') })).toBeTruthy()
  })

  it('links a fully signed CR to the Progress tab', async () => {
    await show({ step: 'BUILD', orivoSignedAt: '2026-12-12T08:00:00Z' })
    expect(screen.getByText(t('changeRequest.signedStarted'))).toBeTruthy()
    expect(
      screen.getByRole('link', { name: t('changeRequest.viewProgress') }).getAttribute('href'),
    ).toBe('/app/projects/p1?tab=progress')
  })

  it.each([
    [{ status: 'REJECTED' as const, rejectionReason: 'No budget' }],
    [{ status: 'CANCELLED' as const, cancelReason: 'Cancelled by Orivo' }],
    [{ projectCancelled: true }],
  ])('hides all actions for closed or frozen CRs', async (data) => {
    await show(data)
    expect(screen.queryByRole('button', { name: t('cr.actions.withdraw') })).toBeNull()
    expect(screen.queryByRole('button', { name: t('cr.actions.confirm') })).toBeNull()
    expect(screen.queryByRole('button', { name: t('cr.actions.reEstimate') })).toBeNull()
  })
})
