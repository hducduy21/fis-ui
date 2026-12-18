import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { changeRequestsApi } from '../../api/changeRequests'
import { progressApi } from '../../api/progress'
import { projectsApi } from '../../api/projects'
import type { ChangeRequestDetail, ProjectDetailResponse, ProjectStep } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenProjectDetail } from './Projects'

vi.mock('../../api/changeRequests', () => ({
  changeRequestsApi: { list: vi.fn(), get: vi.fn(), attachment: vi.fn() },
}))
vi.mock('../../api/projects', () => ({
  projectsApi: {
    get: vi.fn(),
    references: vi.fn(),
    submitPriceDecision: vi.fn(),
    contractDocuments: vi.fn(),
  },
}))
vi.mock('../../api/progress', () => ({
  progressApi: { get: vi.fn() },
}))
vi.mock('../../components/ChatWidgetContext', () => ({
  useChatWidget: () => ({ openProjectChat: vi.fn() }),
}))

const t = makeT('en')
const ok = <T,>(data: T) => ({ success: true, message: '', data })
const project = (step: ProjectStep) =>
  ({
    id: 'p1',
    name: 'Shop',
    status: 'ACTIVE',
    step,
    price: 1000,
    paid: 0,
  }) as ProjectDetailResponse

function Location() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  return (
    <>
      <output data-testid="location">{pathname + search}</output>
      <button onClick={() => navigate(-1)}>history-back</button>
    </>
  )
}

function open(path: string, step: ProjectStep = 'REQUIREMENT_ANALYSIS') {
  vi.mocked(projectsApi.get).mockResolvedValue(ok(project(step)))
  render(
    <MemoryRouter initialEntries={[path]}>
      <Location />
      <Routes>
        <Route path="/app/projects/:id" element={<ScreenProjectDetail t={t} />} />
        <Route
          path="/app/projects/:projectId/change-requests/:crId"
          element={<ScreenProjectDetail t={t} />}
        />
      </Routes>
    </MemoryRouter>,
  )
}

const location = () => screen.getByTestId('location').textContent
// The tab label is followed by its count (contracts, change requests).
const tab = (name: string) =>
  screen.getByRole('tab', { name: new RegExp(`^${t(`projectDetail.tabs.${name}`)}\\d*$`) })
const selected = () => screen.getByRole('tab', { selected: true }).textContent?.replace(/\d+$/, '')

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(projectsApi.references).mockResolvedValue(ok([]))
  vi.mocked(changeRequestsApi.list).mockResolvedValue(ok([]))
  vi.mocked(progressApi.get).mockResolvedValue(ok(null))
  vi.mocked(projectsApi.contractDocuments).mockResolvedValue(ok([]))
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('project detail tabs (US-60)', () => {
  it.each([
    ['', 'REQUIREMENT_ANALYSIS', 'info'],
    ['', 'CONFIRM_CONTRACT_GENERATING', 'contract'],
    ['', 'BUILD', 'progress'],
    ['?tab=nope', 'HANDOVER', 'progress'],
    ['?tab=info', 'BUILD', 'info'],
  ] as const)('opens %j at %s on %s and keeps it in the URL', async (search, step, name) => {
    open(`/app/projects/p1${search}`, step)
    await screen.findByRole('tablist')
    expect(selected()).toBe(t(`projectDetail.tabs.${name}`))
    await waitFor(() => expect(location()).toBe(`/app/projects/p1?tab=${name}`))
  })

  it('switches by click and arrow keys, and Back returns', async () => {
    open('/app/projects/p1')
    await screen.findByRole('tablist')
    fireEvent.click(tab('contract'))
    expect(location()).toBe('/app/projects/p1?tab=contract')
    fireEvent.keyDown(tab('contract'), { key: 'ArrowRight' })
    expect(selected()).toBe(t('projectDetail.tabs.progress'))
    expect(document.activeElement).toBe(tab('progress'))
    fireEvent.keyDown(tab('progress'), { key: 'End' })
    expect(selected()).toBe(t('projectDetail.tabs.change-requests'))
    fireEvent.click(screen.getByText('history-back'))
    expect(selected()).toBe(t('projectDetail.tabs.progress'))
  })

  it('opens a linked CR in its tab, keeps it across tabs and returns to the list', async () => {
    vi.mocked(changeRequestsApi.get).mockResolvedValue(
      ok({
        id: 'c1',
        projectId: 'p1',
        code: 'CR-01',
        title: 'Export to Excel',
        description: 'd',
        step: 'REQUIREMENT_ANALYSIS',
        status: 'ACTIVE',
        currency: 'VND',
        deposit: 0,
        createdAt: '2026-12-10T08:00:00Z',
        attachments: [],
      } as unknown as ChangeRequestDetail),
    )
    open('/app/projects/p1/change-requests/c1', 'BUILD')
    await screen.findByRole('heading', { level: 2, name: 'Export to Excel' })
    expect(selected()).toBe(t('projectDetail.tabs.change-requests'))
    expect(location()).toBe('/app/projects/p1/change-requests/c1')

    fireEvent.click(tab('info'))
    fireEvent.click(tab('change-requests'))
    expect(location()).toBe('/app/projects/p1/change-requests/c1')
    expect(changeRequestsApi.get).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('link', { name: t('cr.detail.back') }))
    expect(location()).toBe('/app/projects/p1?tab=change-requests')
    expect(await screen.findByText(t('cr.empty'))).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Export to Excel' })).toBeNull()
  })

  it('opens the contract tab after the customer confirms the price', async () => {
    vi.mocked(projectsApi.submitPriceDecision).mockResolvedValue(
      ok(project('CONFIRM_CONTRACT_GENERATING')),
    )
    open('/app/projects/p1', 'CONFIRM_PRICE_WAITING_CONFIRMATION')
    fireEvent.click(await screen.findByRole('button', { name: t('projectDetail.action.confirmPrice') }))
    fireEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: t('detail.confirmPrice') }),
    )
    await waitFor(() => expect(location()).toBe('/app/projects/p1?tab=contract'))
    expect(selected()).toBe(t('projectDetail.tabs.contract'))
  })
})
