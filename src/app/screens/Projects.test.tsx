import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { projectsApi } from '../../api/projects'
import type { ProjectDetailResponse, ProjectStep } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenProjectDetail } from './Projects'

vi.mock('../../api/changeRequests', () => ({
  changeRequestsApi: { list: vi.fn(async () => ({ success: true, message: '', data: [] })) },
}))
vi.mock('../../api/projects', () => ({
  projectsApi: { get: vi.fn(), references: vi.fn(), submitPriceDecision: vi.fn(), addReferences: vi.fn() },
}))
vi.mock('../../components/ChatWidgetContext', () => ({
  useChatWidget: () => ({ openProjectChat: vi.fn() }),
}))

const t = makeT('en')

function detail(step: ProjectStep) {
  const data = {
    id: 'p1',
    name: 'Shop',
    status: 'ACTIVE',
    step,
    price: 1000,
    paid: 0,
  } as ProjectDetailResponse
  return { success: true, message: '', data }
}

async function confirmPrice(status: number, message: string) {
  vi.mocked(projectsApi.submitPriceDecision).mockRejectedValue({
    isAxiosError: true,
    response: { status, data: { message } },
  })
  render(
    <MemoryRouter initialEntries={['/app/projects/p1']}>
      <Routes>
        <Route path="/app/projects/:id" element={<ScreenProjectDetail t={t} />} />
      </Routes>
    </MemoryRouter>,
  )
  fireEvent.click(await screen.findByRole('button', { name: t('projectDetail.action.confirmPrice') }))
  fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: t('detail.confirmPrice') }))
}

describe('ScreenProjectDetail price decision errors (BUG-015)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.mocked(projectsApi.references).mockResolvedValue({ success: true, message: '', data: [] })
    vi.mocked(projectsApi.get)
      .mockResolvedValueOnce(detail('CONFIRM_PRICE_WAITING_CONFIRMATION'))
      .mockResolvedValue(detail('CONFIRM_CONTRACT_GENERATING'))
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('refetches on 409 and keeps the message while the buttons disappear', async () => {
    await confirmPrice(409, 'Not awaiting confirmation')
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: t('projectDetail.action.confirmPrice') })).toBeNull(),
    )
    await screen.findAllByText(t('step.CONFIRM_CONTRACT_GENERATING'))
    expect(screen.getByRole('alert').textContent).toBe('Not awaiting confirmation')
    expect(projectsApi.get).toHaveBeenCalledTimes(2)
  })

  it('does not refetch on other errors', async () => {
    await confirmPrice(500, 'Boom')
    expect((await screen.findByRole('alert')).textContent).toBe('Boom')
    expect(projectsApi.get).toHaveBeenCalledTimes(1)
  })
})

describe('ScreenProjectDetail final balance (BUG-027)', () => {
  afterEach(cleanup)

  it.each([
    ['USD', 1999.99, 1000, '999,99 USD'],
    ['VND', 50_000_000, 25_000_000, '25.000.000 VND'],
    ['VND', 1_000_001, 0, '500.000 VND'],
  ])('shows price minus deposit (%s %d, paid %d)', async (currency, price, paid, balance) => {
    vi.resetAllMocks()
    vi.mocked(projectsApi.references).mockResolvedValue({ success: true, message: '', data: [] })
    const response = detail('CONFIRM_CONTRACT_GENERATING')
    vi.mocked(projectsApi.get).mockResolvedValue({
      ...response,
      data: { ...(response.data as ProjectDetailResponse), currency, price, paid },
    })
    render(
      <MemoryRouter initialEntries={['/app/projects/p1?tab=info']}>
        <Routes>
          <Route path="/app/projects/:id" element={<ScreenProjectDetail t={t} />} />
        </Routes>
      </MemoryRouter>,
    )
    const label = await screen.findByText(t('detail.finalBalance'))
    expect(label.parentElement?.parentElement?.lastElementChild?.textContent).toBe(balance)
  })
})

describe('ScreenProjectDetail development days', () => {
  afterEach(cleanup)

  it.each([
    [45, '45'],
    [null, '—'],
  ])('shows %s next to the price', async (developmentDays, shown) => {
    vi.resetAllMocks()
    vi.mocked(projectsApi.references).mockResolvedValue({ success: true, message: '', data: [] })
    const response = detail('CONFIRM_PRICE_WAITING_CONFIRMATION')
    vi.mocked(projectsApi.get).mockResolvedValue({
      ...response,
      data: { ...response.data, developmentDays },
    })
    render(
      <MemoryRouter initialEntries={['/app/projects/p1']}>
        <Routes>
          <Route path="/app/projects/:id" element={<ScreenProjectDetail t={t} />} />
        </Routes>
      </MemoryRouter>,
    )
    expect((await screen.findByTestId('development-days')).textContent).toBe(shown)
  })
})

describe('ScreenProjectDetail reference upload failure (BUG-077)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(projectsApi.get).mockResolvedValue(detail('CONFIRM_CONTRACT_GENERATING'))
    vi.mocked(projectsApi.references).mockResolvedValue({ success: true, message: '', data: [] })
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('shows a localized alert for INVALID_FILE_TYPE', async () => {
    vi.mocked(projectsApi.addReferences).mockRejectedValue({
      isAxiosError: true,
      response: { status: 400, data: { code: 'INVALID_FILE_TYPE', message: 'Only PNG, JPG, and PDF files are allowed' } },
    })
    const vt = makeT('vi')
    const { container } = render(
      <MemoryRouter initialEntries={['/app/projects/p1?tab=info']}>
        <Routes>
          <Route path="/app/projects/:id" element={<ScreenProjectDetail t={vt} />} />
        </Routes>
      </MemoryRouter>,
    )
    await screen.findByText(vt('detail.filesRefs'))
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, { target: { files: [new File(['x'], 'fake.png', { type: 'image/png' })] } })
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe(vt('uploadErrors.reference.INVALID_FILE_TYPE'))
    expect(alert.textContent).not.toContain('Only PNG')
  })

  it('scrolls the error into view so it is visible below the fold (BUG-077 attempt 2)', async () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    vi.mocked(projectsApi.addReferences).mockRejectedValue({
      isAxiosError: true,
      response: { status: 400, data: { code: 'INVALID_FILE_TYPE', message: 'x' } },
    })
    const vt = makeT('vi')
    const { container } = render(
      <MemoryRouter initialEntries={['/app/projects/p1?tab=info']}>
        <Routes>
          <Route path="/app/projects/:id" element={<ScreenProjectDetail t={vt} />} />
        </Routes>
      </MemoryRouter>,
    )
    await screen.findByText(vt('detail.filesRefs'))
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, { target: { files: [new File(['x'], 'fake.png', { type: 'image/png' })] } })
    const alert = await screen.findByRole('alert')
    await vi.waitFor(() => expect(scroll).toHaveBeenCalled())
    expect(scroll.mock.instances[0]).toBe(alert)
  })
})
