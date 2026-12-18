import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { progressApi } from '../../../api/progress'
import type { ProjectProgressResponse } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { ProgressPanel } from '../ProgressPanel'

vi.mock('../../../api/progress', () => ({ progressApi: { get: vi.fn() } }))

const t = makeT('en')
const ok = <T,>(data: T) => ({ success: true, message: '', data })
const empty: ProjectProgressResponse = {
  schemaVersion: 1,
  uploadedAt: '2026-12-13T05:04:03Z',
  sprint: {
    name: 'Sprint 2',
    startDate: '2026-12-01',
    endDate: '2026-12-14',
    tasks: [{ id: 'T-1', title: 'Retry upload', status: 'DONE' }],
  },
  backlog: [],
  epics: [{ id: 'E1', title: 'Auth', content: '<script>alert(1)</script>\n\n**bold**' }],
  changeRequests: [],
}

function show(data: ProjectProgressResponse | null) {
  vi.mocked(progressApi.get).mockResolvedValue(ok(data))
  render(
    <MemoryRouter>
      <ProgressPanel v2 projectId="p1" t={t} />
    </MemoryRouter>,
  )
}

beforeEach(() => vi.resetAllMocks())
afterEach(cleanup)

describe('ProgressPanel v2 (US-79)', () => {
  it('shows the update time, sprint header with completion, four columns and empty states', async () => {
    show(empty)
    expect(await screen.findByText(/Orivo last updated/)).toBeTruthy()
    expect(screen.getByText('Sprint 2')).toBeTruthy()
    expect(screen.getByText(/1 Dec 2026 → 14 Dec 2026/)).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100')
    expect(screen.getByText('1 / 1 tasks')).toBeTruthy()
    const todo = within(screen.getByRole('region', { name: t('progressView.status.TODO') }))
    expect(todo.getByText(t('progressView.emptyColumn'))).toBeTruthy()
    expect(screen.getByText(t('progressView.emptyBacklog'))).toBeTruthy()
  })

  it('shows the existing empty state when nothing is published', async () => {
    show(null)
    expect(await screen.findByText(t('projectTabs.progressEmpty'))).toBeTruthy()
  })

  it('renders epic Markdown without raw HTML', async () => {
    show(empty)
    fireEvent.click(await screen.findByRole('button', { name: /Auth/ }))
    expect(await screen.findByText('bold')).toBeTruthy()
    expect(document.querySelector('script')).toBeNull()
  })
})
