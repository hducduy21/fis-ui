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
  step: 'REQUIREMENT_ANALYSIS',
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

  async function assignWith(tt: typeof t, error: unknown) {
    vi.mocked(adminApi.assignLead).mockRejectedValue(error)
    render(
      <MemoryRouter>
        <ScreenAdminProjects t={tt} />
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByTitle(tt('admin.projects.assignLead')))
    fireEvent.change(screen.getByPlaceholderText(tt('admin.projects.assignLeadPlaceholder')), {
      target: { value: 'u1' },
    })
    fireEvent.click(screen.getByText(tt('admin.projects.save')))
    return (await screen.findByRole('alert')).textContent
  }

  const invalidLead = {
    isAxiosError: true,
    response: {
      status: 400,
      data: { success: false, message: 'The project lead must be an admin', code: 'INVALID_LEAD' },
    },
  }

  it('shows the localized INVALID_LEAD message in Vietnamese, never the backend text (BUG-065)', async () => {
    const vi_ = makeT('vi')
    expect(await assignWith(vi_, invalidLead)).toBe(vi_('leadErrors.code.INVALID_LEAD'))
    expect(vi_('leadErrors.code.INVALID_LEAD')).toBe('Trưởng dự án phải là quản trị viên.')
  })

  it('maps USER_NOT_FOUND to its localized message (BUG-065)', async () => {
    const vi_ = makeT('vi')
    const text = await assignWith(vi_, {
      isAxiosError: true,
      response: { status: 404, data: { success: false, message: 'User not found', code: 'USER_NOT_FOUND' } },
    })
    expect(text).toBe(vi_('leadErrors.code.USER_NOT_FOUND'))
  })

  it('falls back to a generic localized message for unknown codes (BUG-065)', async () => {
    const vi_ = makeT('vi')
    const text = await assignWith(vi_, {
      isAxiosError: true,
      response: { status: 500, data: { success: false, message: 'An unexpected error occurred', code: 'INTERNAL_ERROR' } },
    })
    expect(text).toBe(vi_('leadErrors.generic'))
  })
})
