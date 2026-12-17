import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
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
  render(<ProgressPanel projectId="p1" t={t} />)
}
const column = (status: string) =>
  within(screen.getByRole('region', { name: t(`progressView.status.${status}`) }))

beforeEach(() => vi.resetAllMocks())
afterEach(cleanup)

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
    render(<ProgressPanel projectId="p1" t={t} />)
    fireEvent.click(await screen.findByRole('button', { name: t('common.retry') }))
    expect(await screen.findByText(t('projectTabs.progressEmpty'))).toBeTruthy()
  })
})
