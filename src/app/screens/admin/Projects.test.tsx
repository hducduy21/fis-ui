import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../../../api/admin'
import type { ProjectSummaryResponse } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { ScreenAdminProjects } from './Projects'

vi.mock('../../../api/admin', () => ({
  adminApi: { projects: vi.fn(), advanceStage: vi.fn(), assignLead: vi.fn() },
}))

const t = makeT('en')
const project = {
  id: 'p1',
  name: 'Shop',
  customerName: 'C',
  stage: 'REQUIREMENTS',
  status: 'ACTIVE',
  price: null,
  paid: 0,
  progress: 10,
} as ProjectSummaryResponse

async function advance() {
  render(
    <MemoryRouter>
      <ScreenAdminProjects t={t} />
    </MemoryRouter>,
  )
  fireEvent.click(
    await screen.findByRole('button', { name: new RegExp(t('admin.projects.advanceStage')) }),
  )
}

describe('ScreenAdminProjects advance stage errors (BUG-016)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.mocked(adminApi.projects).mockResolvedValue({ success: true, message: '', data: [project] })
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('shows the server message', async () => {
    vi.mocked(adminApi.advanceStage).mockRejectedValue({
      isAxiosError: true,
      response: { status: 500, data: { message: 'Boom' } },
    })
    await advance()
    expect((await screen.findByRole('alert')).textContent).toBe('Shop: Boom')
  })

  it('shows a fallback message without a server response', async () => {
    vi.mocked(adminApi.advanceStage).mockRejectedValue(new Error('network'))
    await advance()
    expect((await screen.findByRole('alert')).textContent).toBe(`Shop: ${t('common.saveFailed')}`)
  })
})

describe('ScreenAdminProjects assign lead errors (US-14)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(adminApi.projects).mockResolvedValue({ success: true, message: '', data: [project] })
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('shows the INVALID_LEAD message in the popover', async () => {
    vi.mocked(adminApi.assignLead).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 400,
        data: { message: 'The project lead must be an admin', code: 'INVALID_LEAD' },
      },
    })
    render(
      <MemoryRouter>
        <ScreenAdminProjects t={t} />
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByTitle(t('admin.projects.assignLead')))
    fireEvent.change(screen.getByPlaceholderText(t('admin.projects.assignLeadPlaceholder')), {
      target: { value: 'u1' },
    })
    fireEvent.click(screen.getByText(t('admin.projects.save')))
    expect((await screen.findByRole('alert')).textContent).toBe('The project lead must be an admin')
  })
})
