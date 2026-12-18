import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invoicesApi } from '../../api/invoices'
import { projectsApi } from '../../api/projects'
import type { ProjectDetailResponse, ProjectStatus } from '../../api/types'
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

function renderStatus(status: ProjectStatus, progress = 100) {
  vi.mocked(projectsApi.get).mockResolvedValue(
    ok({
      id: 'p1',
      code: 'ORV-1',
      name: 'Shop',
      status,
      step: 'HANDOVER',
      type: 'WEBSITE',
      price: 1000,
      paid: 1000,
      progress,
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

describe('project detail finished states (US-91)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(projectsApi.references).mockResolvedValue(ok([]))
    vi.mocked(projectsApi.contractDocuments).mockResolvedValue(ok([]))
    vi.mocked(invoicesApi.list).mockResolvedValue(ok([]))
  })
  afterEach(cleanup)

  it('COMPLETED shows the banner with "new project" and a fully done stepper', async () => {
    renderStatus('COMPLETED')
    const banner = await screen.findByTestId('status-banner')
    expect(banner.textContent).toContain(t('projectDetail.completed.title'))
    expect(
      within(banner).getByRole('link', { name: t('projectDetail.completed.action') }).getAttribute('href'),
    ).toBe('/app/projects/new')
    expect(screen.queryByTestId('action-banner')).toBeNull()
    const steps = screen.getByRole('list', { name: t('projectDetail.stagesLabel') })
    expect(steps.querySelectorAll('.v2-step-done')).toHaveLength(4)
    expect(steps.querySelector('[aria-current="step"]')).toBeNull()
  })

  it('CANCELLED shows the gray banner with the data-kept text and no actions', async () => {
    renderStatus('CANCELLED')
    const banner = await screen.findByTestId('status-banner')
    expect(banner.textContent).toContain(t('projectDetail.cancelled.title'))
    expect(banner.textContent).toContain(t('projectDetail.cancelled.desc'))
    expect(within(banner).queryAllByRole('link')).toHaveLength(0)
    expect(within(banner).queryAllByRole('button')).toHaveLength(0)
    const steps = screen.getByRole('list', { name: t('projectDetail.stagesLabel') })
    expect(steps.querySelectorAll('.v2-step-done')).toHaveLength(0)
  })

  it('CANCELLED shows no stage progress and no team-chat action (BUG-133)', async () => {
    renderStatus('CANCELLED')
    await screen.findByTestId('status-banner')
    const stage = screen.getByRole('region', { name: t('dash.currentStage') })
    expect(within(stage).queryByRole('progressbar')).toBeNull()
    expect(screen.queryByRole('button', { name: t('common.messageTeam') })).toBeNull()
  })

  it('COMPLETED keeps the stage progress and the team-chat action', async () => {
    renderStatus('COMPLETED')
    await screen.findByTestId('status-banner')
    const stage = screen.getByRole('region', { name: t('dash.currentStage') })
    expect(within(stage).getByRole('progressbar')).toBeTruthy()
    expect(screen.getByRole('button', { name: t('common.messageTeam') })).toBeTruthy()
  })

  it('COMPLETED shows 100% even when the API progress is stale (BUG-134)', async () => {
    renderStatus('COMPLETED', 75)
    await screen.findByTestId('status-banner')
    const stage = screen.getByRole('region', { name: t('dash.currentStage') })
    expect(within(stage).getByText('100%')).toBeTruthy()
    expect(within(stage).queryByText('75%')).toBeNull()
  })

  it('shows an inline error with retry when the project fails to load', async () => {
    vi.mocked(projectsApi.get).mockRejectedValue({ response: { status: 500, data: {} } })
    render(
      <MemoryRouter initialEntries={['/app/projects/p1']}>
        <Routes>
          <Route path="/app/projects/:id" element={<ScreenProjectDetail t={t} />} />
        </Routes>
      </MemoryRouter>,
    )
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain(t('projectDetail.loadError'))
    expect(within(alert).getByRole('button', { name: t('common.retry') })).toBeTruthy()
  })
})
