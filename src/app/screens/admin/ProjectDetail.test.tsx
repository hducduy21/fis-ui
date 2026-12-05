import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../../../api/admin'
import { projectsApi } from '../../../api/projects'
import type { ProjectDetailResponse } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { ScreenAdminProjectDetail } from './ProjectDetail'

vi.mock('../../../api/admin', () => ({ adminApi: { updateProject: vi.fn() } }))
vi.mock('../../../api/projects', () => ({ projectsApi: { get: vi.fn(), activity: vi.fn() } }))

const t = makeT('en')
const project = {
  id: 'p1',
  name: 'Shop',
  type: 'WEBSITE',
  description: 'd',
  stage: 'REQUIREMENTS',
  status: 'ACTIVE',
  price: null,
  paid: 0,
  createdAt: '2026-01-01T00:00:00Z',
  entityName: 'Acme',
  entityUserPosition: 'Director',
} as ProjectDetailResponse

async function edit(position: string) {
  render(
    <MemoryRouter initialEntries={['/admin/projects/p1']}>
      <Routes>
        <Route path="/admin/projects/:id" element={<ScreenAdminProjectDetail t={t} />} />
      </Routes>
    </MemoryRouter>,
  )
  fireEvent.click(await screen.findByRole('button', { name: t('admin.projectDetail.edit') }))
  const input = screen.getByRole('textbox', { name: t('admin.projectDetail.f_entityUserPosition') })
  fireEvent.change(input, { target: { value: position } })
  fireEvent.click(screen.getByRole('button', { name: t('admin.projectDetail.save') }))
}

describe('ScreenAdminProjectDetail entity position', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(projectsApi.get).mockResolvedValue({ success: true, message: '', data: project })
    vi.mocked(projectsApi.activity).mockResolvedValue({ success: true, message: '', data: [] })
    vi.mocked(adminApi.updateProject).mockResolvedValue({
      success: true,
      message: '',
      data: project,
    })
  })
  afterEach(cleanup)

  it('sends the changed position', async () => {
    await edit('CEO')
    await waitFor(() =>
      expect(adminApi.updateProject).toHaveBeenCalledWith('p1', { entityUserPosition: 'CEO' }),
    )
  })

  it('sends an empty string to clear it', async () => {
    await edit('  ')
    await waitFor(() =>
      expect(adminApi.updateProject).toHaveBeenCalledWith('p1', { entityUserPosition: '' }),
    )
  })

  it('does not save 256 characters', async () => {
    await edit('a'.repeat(256))
    expect(screen.getAllByText(t('newp_extra.entityPositionTooLong')).length).toBeGreaterThan(0)
    expect(adminApi.updateProject).not.toHaveBeenCalled()
  })
})
