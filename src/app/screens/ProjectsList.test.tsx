import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { projectsApi } from '../../api/projects'
import type { ProjectStatus, ProjectStep, ProjectSummaryResponse } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenProjects } from './ProjectsList'

vi.mock('../../api/projects', () => ({ projectsApi: { list: vi.fn() } }))

const t = makeT('vi')

function proj(
  id: string,
  status: ProjectStatus,
  step: ProjectStep,
  price: number | null = 1000000,
) {
  return {
    id,
    code: `C-${id}`,
    name: `Name ${id}`,
    type: 'WEBSITE',
    step,
    status,
    progress: 40,
    price,
    currency: 'VND',
    budget: null,
    paid: 0,
    dueDate: null,
    leadName: null,
    customerName: 'x',
    createdAt: '2026-01-01T00:00:00Z',
  } as ProjectSummaryResponse
}

function renderList(list: ProjectSummaryResponse[]) {
  vi.mocked(projectsApi.list).mockResolvedValue({ success: true, message: '', data: list })
  render(
    <MemoryRouter>
      <ScreenProjects t={t} />
    </MemoryRouter>,
  )
}

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('ScreenProjects', () => {
  const list = [
    proj('1', 'ACTIVE', 'BUILD'),
    proj('2', 'ACTIVE', 'CONFIRM_PRICE_WAITING_CONFIRMATION', null),
    proj('3', 'COMPLETED', 'HANDOVER'),
    proj('4', 'CANCELLED', 'BUILD'),
  ]

  it('filters rows and the counts match', async () => {
    renderList(list)
    await screen.findByText('Name 1')
    expect(screen.getAllByRole('row')).toHaveLength(5)
    expect(screen.getByRole('tab', { name: /Đang chạy/ }).textContent).toContain('2')
    fireEvent.click(screen.getByRole('tab', { name: /Đang chạy/ }))
    expect(screen.getAllByRole('row')).toHaveLength(3)
    fireEvent.click(screen.getByRole('tab', { name: /Đã bàn giao/ }))
    expect(screen.getAllByRole('row')).toHaveLength(2)
  })

  it('shows the cancelled pill without a progress bar', async () => {
    renderList(list)
    const row = (await screen.findByText('Name 4')).closest('tr') as HTMLElement
    expect(within(row).getByText('Đã huỷ')).toBeTruthy()
    expect(within(row).queryByRole('progressbar')).toBeNull()
    const active = screen.getByText('Name 1').closest('tr') as HTMLElement
    expect(within(active).getByRole('progressbar')).toBeTruthy()
  })

  it('shows next action, awaiting quote and a detail link', async () => {
    renderList(list)
    const row = (await screen.findByText('Name 2')).closest('tr') as HTMLElement
    expect(within(row).getByText('Xác nhận giá')).toBeTruthy()
    expect(within(row).getByText('Chờ báo giá')).toBeTruthy()
    expect(within(row).getByRole('link').getAttribute('href')).toBe('/app/projects/2')
  })

  it('offers retry on error', async () => {
    vi.mocked(projectsApi.list).mockRejectedValue(new Error('boom'))
    render(
      <MemoryRouter>
        <ScreenProjects t={t} />
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByRole('button', { name: t('common.retry') }))
    expect(projectsApi.list).toHaveBeenCalledTimes(2)
  })

  it('shows the empty placeholder', async () => {
    renderList([])
    expect(await screen.findByText(t('emptyStates.projectsTitle'))).toBeTruthy()
    expect(screen.getByRole('link', { name: t('emptyStates.createProject') }).getAttribute('href')).toBe('/app/projects/new')
  })
})
