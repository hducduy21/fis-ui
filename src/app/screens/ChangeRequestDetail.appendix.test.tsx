import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { changeRequestsApi } from '../../api/changeRequests'
import type { ChangeRequestDetail, ProjectStep } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenChangeRequestDetail } from './ChangeRequestDetail'

vi.mock('../../api/changeRequests', () => ({
  changeRequestsApi: { get: vi.fn(), generateAppendix: vi.fn(), appendix: vi.fn() },
}))

const t = makeT('en')
const cr: ChangeRequestDetail = {
  id: 'c1',
  projectId: 'p1',
  projectCode: 'PRJ-1',
  projectName: 'Shop',
  code: 'CR-01',
  title: 'Export to Excel',
  description: 'd',
  stage: 'CONFIRM',
  step: 'CONFIRM_CONTRACT_GENERATING',
  status: 'ACTIVE',
  currency: 'VND',
  price: 100,
  deposit: 0,
  createdAt: '2026-12-10T08:00:00Z',
  projectCancelled: false,
  attachments: [],
}
const ok = (data: Partial<ChangeRequestDetail> = {}) => ({
  success: true,
  message: '',
  data: { ...cr, ...data },
})
const failure = (code: string, status = 400) => ({
  isAxiosError: true,
  response: { status, data: { code, message: 'raw backend text' } },
})
const load = (data: Partial<ChangeRequestDetail> = {}) =>
  vi.mocked(changeRequestsApi.get).mockResolvedValue(ok(data))
const ready = {
  step: 'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN' as ProjectStep,
  appendixAvailable: true,
}

async function renderAs(area: 'app' | 'admin') {
  render(
    <MemoryRouter initialEntries={[`/${area}/projects/p1/change-requests/c1`]}>
      <Routes>
        <Route
          path={`/${area}/projects/:projectId/change-requests/:crId`}
          element={<ScreenChangeRequestDetail t={t} area={area} />}
        />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByRole('heading', { level: 1 })
}
const button = (key: string) => screen.queryByRole('button', { name: t(key) })
const click = (key: string) => fireEvent.click(screen.getByRole('button', { name: t(key) }))

beforeEach(() => {
  vi.resetAllMocks()
  URL.createObjectURL = vi.fn(() => 'blob:appendix')
  URL.revokeObjectURL = vi.fn()
  vi.mocked(changeRequestsApi.appendix).mockResolvedValue(new Blob(['%PDF']))
})
afterEach(cleanup)

describe('appendix (US-27)', () => {
  it('shows the owner a waiting state without retry', async () => {
    load()
    await renderAs('app')
    expect(screen.getByText(t('cr.appendix.generating'))).toBeTruthy()
    expect(button('cr.appendix.retry')).toBeNull()
    expect(changeRequestsApi.appendix).not.toHaveBeenCalled()
    click('cr.appendix.refresh')
    await waitFor(() => expect(changeRequestsApi.get).toHaveBeenCalledTimes(2))
  })

  it('lets an admin retry and then shows the fetched PDF', async () => {
    load()
    vi.mocked(changeRequestsApi.generateAppendix).mockResolvedValue(ok(ready))
    await renderAs('admin')
    click('cr.appendix.retry')
    const frame = await screen.findByTitle(t('cr.appendix.title'))
    expect(frame.getAttribute('src')).toBe('blob:appendix')
    expect(changeRequestsApi.generateAppendix).toHaveBeenCalledWith('c1')
    expect(changeRequestsApi.appendix).toHaveBeenCalledWith('c1')
    expect(button('cr.appendix.retry')).toBeNull()
  })

  it.each(['CONTRACT_GENERATION_FAILED', 'APPENDIX_TEMPLATE_MISSING', 'INVALID_STEP'])(
    'shows a localized %s after a failed retry',
    async (code) => {
      load()
      vi.mocked(changeRequestsApi.generateAppendix).mockRejectedValue(failure(code, 500))
      await renderAs('admin')
      click('cr.appendix.retry')
      expect((await screen.findByRole('alert')).textContent).toBe(t(`cr.actions.errors.${code}`))
    },
  )

  it.each(['app', 'admin'] as const)('shows the viewer to %s on a closed CR', async (area) => {
    load({ ...ready, status: 'CANCELLED' })
    await renderAs(area)
    expect(await screen.findByTitle(t('cr.appendix.title'))).toBeTruthy()
  })

  it('reports a failed PDF fetch and retries', async () => {
    load(ready)
    vi.mocked(changeRequestsApi.appendix).mockRejectedValueOnce(new Error('x'))
    await renderAs('app')
    expect(await screen.findByText(t('cr.appendix.error'))).toBeTruthy()
    click('common.retry')
    expect(await screen.findByTitle(t('cr.appendix.title'))).toBeTruthy()
  })
})
