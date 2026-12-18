import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../../../api/admin'
import type { ProjectSummaryResponse } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { ScreenAdminProjects } from './Projects'
import { stageFromStep } from '../../../data/projectStep'

vi.mock('../../../api/admin', () => ({
  adminApi: { projects: vi.fn(), advanceStage: vi.fn(), assignLead: vi.fn() },
}))

const t = makeT('en')
const mk = (id: string, step: ProjectSummaryResponse['step'], price: number | null) =>
  ({ id, name: `P-${id}`, customerName: 'C', code: id, step, status: 'ACTIVE', price, paid: 0, progress: 10 }) as ProjectSummaryResponse

function renderAt(url = '/admin/projects') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <ScreenAdminProjects t={t} />
    </MemoryRouter>,
  )
}
const select = () => screen.findByLabelText(t('admin.projects.stageFilter.label'))

describe('ScreenAdminProjects stage filter (US-31)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(adminApi.projects).mockImplementation(async (stage) => ({
      success: true,
      message: '',
      data: [mk('a', 'CONFIRM_PRICE_ESTIMATING', 100), mk('b', 'CONFIRM_PRICE_ESTIMATING', null), mk('c', 'BUILD', 5)].filter((p) => !stage || stageFromStep(p.step) === stage),
    }))
  })
  afterEach(cleanup)

  it('requests without stage for All and with stage per option', async () => {
    renderAt()
    fireEvent.change(await select(), { target: { value: 'CONFIRM' } })
    await waitFor(() => expect(adminApi.projects).toHaveBeenLastCalledWith('CONFIRM'))
    expect(await screen.findByText('P-a')).toBeTruthy()
    expect(screen.queryByText('P-c')).toBeNull()
    fireEvent.change(await select(), { target: { value: 'HANDOVER' } })
    await waitFor(() => expect(adminApi.projects).toHaveBeenLastCalledWith('HANDOVER'))
    fireEvent.change(await select(), { target: { value: '' } })
    await waitFor(() => expect(adminApi.projects).toHaveBeenLastCalledWith(undefined))
    expect(await screen.findByText('P-c')).toBeTruthy()
  })

  it('reads the stage from the URL and ignores unknown values', async () => {
    renderAt('/admin/projects?stage=BUILD')
    expect(((await select()) as HTMLSelectElement).value).toBe('BUILD')
    expect(adminApi.projects).toHaveBeenCalledWith('BUILD')
    cleanup()
    vi.mocked(adminApi.projects).mockClear()
    renderAt('/admin/projects?stage=SIGN_OFF')
    expect(((await select()) as HTMLSelectElement).value).toBe('')
    expect(adminApi.projects).toHaveBeenCalledWith(undefined)
  })

  it('combines the stage with a list tab', async () => {
    renderAt('/admin/projects?stage=CONFIRM')
    await screen.findByText('P-a')
    fireEvent.click(screen.getByRole('button', { name: new RegExp(t('admin.projects.filter_unpriced')) }))
    expect(screen.getByText('P-b')).toBeTruthy()
    expect(screen.queryByText('P-a')).toBeNull()
  })

  it('shows the empty state and clears the filter', async () => {
    renderAt('/admin/projects?stage=HANDOVER')
    expect(await screen.findByText(t('admin.projects.stageFilter.empty'))).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: t('admin.projects.stageFilter.clear') }))
    expect(await screen.findByText('P-a')).toBeTruthy()
  })

  it('shows a generic error with retry', async () => {
    vi.mocked(adminApi.projects).mockRejectedValueOnce({ response: { data: { message: 'raw backend text' } } })
    renderAt()
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain(t('admin.projects.stageFilter.error'))
    expect(alert.textContent).not.toContain('raw backend text')
    fireEvent.click(screen.getByRole('button', { name: t('admin.projects.stageFilter.retry') }))
    expect(await screen.findByText('P-a')).toBeTruthy()
  })
})
