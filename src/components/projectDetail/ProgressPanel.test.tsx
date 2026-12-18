import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { progressApi } from '../../api/progress'
import type { ProjectProgressResponse } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ProgressPanel } from './ProgressPanel'

vi.mock('../../api/progress', () => ({ progressApi: { get: vi.fn() } }))

const t = makeT('en')
const ok = <T,>(data: T) => ({ success: true, message: '', data })
const progress: ProjectProgressResponse = {
  schemaVersion: 1,
  uploadedAt: '2026-12-13T05:04:03Z',
  sprint: {
    name: 'Sprint 2',
    goal: 'Checkout flow',
    startDate: '2026-12-01',
    endDate: '2026-12-14',
    tasks: [
      {
        id: 'T-12',
        title: 'Pay by QR',
        status: 'BLOCKED',
        priority: 'HIGH',
        points: 5,
        assignee: 'Lan',
        epicId: 'E1',
        description: 'Show a QR code',
        blockedReason: 'Waiting for the bank',
      },
    ],
  },
  backlog: [{ id: 'T-20', title: 'Export orders', status: 'TODO' }],
  epics: [{ id: 'E1', title: 'Payments' }],
  changeRequests: [],
}

const show = (data: ProjectProgressResponse | null) => {
  vi.mocked(progressApi.get).mockResolvedValue(ok(data))
  render(
    <MemoryRouter>
      <ProgressPanel projectId="p1" t={t} />
    </MemoryRouter>,
  )
}
const column = (status: string) =>
  within(screen.getByRole('region', { name: t(`progressView.status.${status}`) }))

beforeEach(() => vi.resetAllMocks())
afterEach(cleanup)

const withCrs: ProjectProgressResponse = {
  ...progress,
  sprint: {
    ...progress.sprint!,
    tasks: [
      ...progress.sprint!.tasks,
      { id: 'T-30', title: 'Loyalty page', status: 'DONE', crCode: 'CR-01' },
    ],
  },
  backlog: [
    { id: 'T-20', title: 'Export orders', status: 'TODO' },
    { id: 'T-31', title: 'Points API', status: 'TODO', crCode: 'CR-02' },
  ],
  changeRequests: [
    { code: 'CR-01', id: 'c1', title: 'Loyalty', status: 'COMPLETED', step: 'HANDOVER' },
    { code: 'CR-02', id: 'c2', title: 'Points', status: 'ACTIVE', step: 'BUILD' },
  ],
}

describe('CR labels and filter (US-66)', () => {
  it('labels CR tasks with their live status and links to the CR in the CR tab', async () => {
    show(withCrs)
    const label = await screen.findByRole('link', {
      name: t('progressView.openCr', { code: 'CR-01' }),
    })
    expect(label.textContent).toBe(`CR-01 · ${t('cr.status.COMPLETED')}`)
    expect(label.getAttribute('href')).toBe('/app/projects/p1/change-requests/c1')
  })

  it('filters by contract scope and by CR', async () => {
    show(withCrs)
    const select = await screen.findByRole('combobox', { name: t('progressView.scope') })
    expect(screen.getByText('Loyalty page')).toBeTruthy()
    fireEvent.change(select, { target: { value: 'contract' } })
    expect(screen.queryByText('Loyalty page')).toBeNull()
    expect(screen.queryByText('Points API')).toBeNull()
    expect(screen.getByText('Pay by QR')).toBeTruthy()
    expect(screen.getByText('Export orders')).toBeTruthy()
    fireEvent.change(select, { target: { value: 'CR-02' } })
    expect(screen.getByText('Points API')).toBeTruthy()
    expect(screen.queryByText('Pay by QR')).toBeNull()
    expect(screen.queryByText('Export orders')).toBeNull()
    fireEvent.change(select, { target: { value: 'all' } })
    expect(screen.getByText('Loyalty page')).toBeTruthy()
  })

  it('has no filter without CR tasks', async () => {
    show(progress)
    await screen.findByText('Checkout flow')
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('shows the CR label in the task dialog and closes it when followed', async () => {
    show(withCrs)
    fireEvent.click(await screen.findByRole('button', { name: /Loyalty page/ }))
    const link = within(screen.getByRole('dialog')).getByRole('link', {
      name: t('progressView.openCr', { code: 'CR-01' }),
    })
    fireEvent.click(link)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('ProgressPanel (US-63)', () => {
  it('shows the upload time, sprint, the four columns and the backlog', async () => {
    show(progress)
    expect(screen.getByRole('status')).toBeTruthy()
    expect(await screen.findByText(t('progressView.updated', { date: '13 Dec 2026' }))).toBeTruthy()
    expect(screen.getByText('Checkout flow')).toBeTruthy()
    expect(screen.getByText(/1 Dec 2026.*14 Dec 2026/)).toBeTruthy()
    const card = column('BLOCKED').getByRole('button', { name: /Pay by QR/ })
    for (const text of ['High', '5 points', 'Lan', 'Payments'])
      expect(card.textContent).toContain(text)
    for (const status of ['TODO', 'IN_PROGRESS', 'DONE'])
      expect(column(status).getByText(t('progressView.emptyColumn'))).toBeTruthy()
    const backlog = screen.getByRole('list', { name: t('progressView.backlog') })
    expect(within(backlog).getByRole('button', { name: /Export orders/ })).toBeTruthy()
    expect(progressApi.get).toHaveBeenCalledWith('p1')
  })

  it('opens a task with description and blocked reason, closed by Esc', async () => {
    show(progress)
    fireEvent.click(await screen.findByRole('button', { name: /Pay by QR/ }))
    const dialog = within(screen.getByRole('dialog', { name: 'Pay by QR' }))
    expect(dialog.getByText('Show a QR code')).toBeTruthy()
    expect(dialog.getByText('Waiting for the bank')).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the no-data message', async () => {
    show(null)
    expect(await screen.findByText(t('projectTabs.progressEmpty'))).toBeTruthy()
  })

  it('shows no sprint and an empty backlog', async () => {
    show({ ...progress, sprint: null, backlog: [] })
    expect(await screen.findByText(t('progressView.noSprint'))).toBeTruthy()
    expect(screen.getByText(t('progressView.emptyBacklog'))).toBeTruthy()
  })

  it('retries after a load error', async () => {
    vi.mocked(progressApi.get).mockRejectedValueOnce(new Error('boom'))
    vi.mocked(progressApi.get).mockResolvedValue(ok(null))
    render(
      <MemoryRouter>
        <ProgressPanel projectId="p1" t={t} />
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByRole('button', { name: t('common.retry') }))
    expect(await screen.findByText(t('projectTabs.progressEmpty'))).toBeTruthy()
  })
})
