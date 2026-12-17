import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { changeRequestsApi } from '../../api/changeRequests'
import type { ChangeRequestSummary, ProjectStep, ProjectStatus } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ChangeRequestSection } from './ChangeRequestSection'

vi.mock('../../api/changeRequests', () => ({ changeRequestsApi: { list: vi.fn() } }))

const t = makeT('en')
const ok = (data: ChangeRequestSummary[]) => ({ success: true, message: '', data })
const cr: ChangeRequestSummary = {
  id: 'c1',
  projectId: 'p1',
  code: 'CR-01',
  title: 'Export to Excel',
  step: 'REQUIREMENT_ANALYSIS',
  status: 'ACTIVE',
  currency: 'USD',
  price: null,
  deposit: 0,
  createdAt: '2026-12-10T08:00:00Z',
}

function renderSection(
  area: 'app' | 'admin' = 'app',
  step: ProjectStep = 'BUILD',
  status: ProjectStatus = 'ACTIVE',
) {
  return render(
    <MemoryRouter>
      <ChangeRequestSection project={{ id: 'p1', step, status }} area={area} t={t} />
    </MemoryRouter>,
  )
}

describe('ChangeRequestSection', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(changeRequestsApi.list).mockResolvedValue(ok([]))
  })
  afterEach(cleanup)

  it('shows the loading then the empty state', async () => {
    renderSection()
    expect(screen.getByRole('status')).toBeTruthy()
    expect(await screen.findByText(t('cr.empty'))).toBeTruthy()
    expect(changeRequestsApi.list).toHaveBeenCalledWith('p1')
  })

  it('lists CRs with a link to the detail', async () => {
    vi.mocked(changeRequestsApi.list).mockResolvedValue(
      ok([cr, { ...cr, id: 'c2', code: 'CR-02', price: 2000, deposit: 1000 }]),
    )
    renderSection('admin')
    const link = await screen.findByRole('link', { name: /CR-01/ })
    expect(link.getAttribute('href')).toBe('/admin/projects/p1/change-requests/c1')
    expect(link.textContent).toContain(t('cr.notPriced'))
    expect(screen.getByRole('link', { name: /CR-02/ }).textContent).toContain('2.000,00 USD')
  })

  it('shows an error with retry', async () => {
    vi.mocked(changeRequestsApi.list).mockRejectedValueOnce(new Error('boom'))
    renderSection()
    fireEvent.click(await screen.findByRole('button', { name: t('common.retry') }))
    expect(await screen.findByText(t('cr.empty'))).toBeTruthy()
  })

  it.each([
    ['app', 'BUILD', 'ACTIVE', true],
    ['app', 'HANDOVER', 'COMPLETED', true],
    ['app', 'CONFIRM_PRICE_ESTIMATING', 'ACTIVE', false],
    ['app', 'BUILD', 'CANCELLED', false],
    ['admin', 'BUILD', 'ACTIVE', false],
  ] as const)('%s %s %s shows the create link: %s', async (area, step, status, shown) => {
    renderSection(area, step, status)
    await screen.findByText(t('cr.empty'))
    expect(screen.queryByRole('link', { name: t('cr.new') }) !== null).toBe(shown)
    // Only the owner is told why the button is missing.
    expect(screen.queryByText(t('cr.createUnavailable')) !== null).toBe(!shown && area === 'app')
  })
})
