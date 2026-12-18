import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../api/client'
import type { ProjectSummaryResponse } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenDashboard } from './Dashboard'

vi.mock('../../api/client', () => ({ apiClient: { get: vi.fn() } }))
vi.mock('../../auth/AuthContext', () => ({
  useAuth: () => ({ session: { fullName: 'Ann Lee' } }),
}))

const t = makeT('en')

const project = {
  id: 'p1',
  name: 'Shop',
  step: 'CONFIRM_PRICE_ESTIMATING',
  status: 'ACTIVE',
  progress: 40,
  price: 1000,
  paid: 0,
  currency: 'USD',
  dueDate: '2027-01-01',
} as unknown as ProjectSummaryResponse

function mockApi(projects: ProjectSummaryResponse[]) {
  vi.mocked(apiClient.get).mockImplementation((url: string) => {
    const ok = (data: unknown) => Promise.resolve({ data: { success: true, message: '', data } })
    if (url === '/api/projects') return ok(projects)
    if (url === '/api/notifications') return ok([])
    if (url === `/api/projects/${project.id}`) return ok({ ...project, recentActivity: [] })
    return Promise.reject({ response: { status: 404, data: { message: `404 ${url}` } } })
  })
}

function requestedUrls(): string[] {
  return vi.mocked(apiClient.get).mock.calls.map((c) => String(c[0]))
}

function renderDashboard() {
  render(
    <MemoryRouter>
      <ScreenDashboard t={t} />
    </MemoryRouter>,
  )
}

describe('ScreenDashboard requests (BUG-044)', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('never requests /api/projects/ with an empty id and loads the featured project by id', async () => {
    mockApi([project])
    renderDashboard()

    await waitFor(() => expect(requestedUrls()).toContain('/api/projects/p1'))
    expect(requestedUrls()).not.toContain('/api/projects/')
    expect(requestedUrls().every((u) => u === '/api/projects' || u === '/api/notifications' || u === '/api/projects/p1')).toBe(true)
  })

  it('makes no project-detail request when the user has no projects', async () => {
    mockApi([])
    renderDashboard()

    await screen.findByText(t('common.noProjectsYet'))
    expect(requestedUrls().filter((u) => u.startsWith('/api/projects/'))).toEqual([])
  })
})
