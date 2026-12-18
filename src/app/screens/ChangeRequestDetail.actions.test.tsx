import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { changeRequestsApi } from '../../api/changeRequests'
import type { ChangeRequestDetail, ProjectStep } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenChangeRequestDetail } from './ChangeRequestDetail'

vi.mock('../../api/changeRequests', () => ({
  changeRequestsApi: {
    get: vi.fn(),
    startAnalysis: vi.fn(),
    reject: vi.fn(),
    withdraw: vi.fn(),
    setPrice: vi.fn(),
    decidePrice: vi.fn(),
  },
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
  step: 'REQUIREMENT_ANALYSIS',
  status: 'ACTIVE',
  currency: 'VND',
  price: null,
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
  await screen.findAllByRole('heading', { level: 2 })
}
const button = (key: string) => screen.queryByRole('button', { name: t(key) })
const click = (key: string) => fireEvent.click(screen.getByRole('button', { name: t(key) }))
const reasonBox = () => screen.getByRole('textbox')

beforeEach(() => vi.resetAllMocks())
afterEach(cleanup)

describe('admin start analysis and reject (US-25)', () => {
  it.each<[ProjectStep, boolean, boolean]>([
    ['REQUIREMENT_ANALYSIS', true, true],
    ['CONFIRM_PRICE_ESTIMATING', false, true],
    ['CONFIRM_PRICE_WAITING_CONFIRMATION', false, false],
    ['CONFIRM_PRICE_RE_ESTIMATE', false, false],
    ['CONFIRM_CONTRACT_GENERATING', false, false],
  ])('offers the actions of step %s', async (step, start, reject) => {
    load({ step })
    await renderAs('admin')
    expect(!!button('cr.actions.startAnalysis')).toBe(start)
    expect(!!button('cr.actions.reject')).toBe(reject)
  })

  it.each([{ status: 'REJECTED' as const }, { projectCancelled: true }])(
    'offers nothing for %o',
    async (data) => {
      load(data)
      await renderAs('admin')
      expect(button('cr.actions.startAnalysis')).toBeNull()
      expect(button('cr.actions.reject')).toBeNull()
    },
  )

  it('offers nothing to the customer', async () => {
    load()
    await renderAs('app')
    expect(button('cr.actions.startAnalysis')).toBeNull()
    expect(button('cr.actions.reject')).toBeNull()
  })

  it('starts the analysis and shows the response', async () => {
    load()
    vi.mocked(changeRequestsApi.startAnalysis).mockResolvedValue(
      ok({ step: 'CONFIRM_PRICE_ESTIMATING' }),
    )
    await renderAs('admin')
    click('cr.actions.startAnalysis')
    await waitFor(() => expect(button('cr.actions.startAnalysis')).toBeNull())
    expect(changeRequestsApi.startAnalysis).toHaveBeenCalledWith('c1')
    expect(changeRequestsApi.get).toHaveBeenCalledTimes(1)
  })

  it('requires a reason of at most 1000 characters and sends it trimmed', async () => {
    load()
    vi.mocked(changeRequestsApi.reject).mockResolvedValue(
      ok({ status: 'REJECTED', rejectionReason: 'Too big' }),
    )
    await renderAs('admin')
    click('cr.actions.reject')
    fireEvent.change(reasonBox(), { target: { value: '   ' } })
    click('cr.actions.rejectConfirm')
    expect(screen.getByRole('alert').textContent).toBe(t('cr.actions.reasonRequired'))
    fireEvent.change(reasonBox(), { target: { value: 'x'.repeat(1001) } })
    click('cr.actions.rejectConfirm')
    expect(screen.getByRole('alert').textContent).toBe(t('cr.actions.reasonTooLong'))
    expect(changeRequestsApi.reject).not.toHaveBeenCalled()

    fireEvent.change(reasonBox(), { target: { value: '  Too big  ' } })
    click('cr.actions.rejectConfirm')
    expect(await screen.findByText('Too big')).toBeTruthy()
    expect(changeRequestsApi.reject).toHaveBeenCalledWith('c1', 'Too big')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('closes the dialog on dismiss without a call', async () => {
    load()
    await renderAs('admin')
    click('cr.actions.reject')
    click('cr.actions.dismiss')
    expect(screen.queryByRole('dialog')).toBeNull()
    click('cr.actions.reject')
    fireEvent.keyDown(reasonBox(), { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(changeRequestsApi.reject).not.toHaveBeenCalled()
  })

  it.each(['INVALID_STEP', 'CHANGE_REQUEST_CLOSED', 'PROJECT_CANCELLED'])(
    'maps %s and reloads the CR',
    async (code) => {
      load()
      vi.mocked(changeRequestsApi.startAnalysis).mockRejectedValue(failure(code))
      await renderAs('admin')
      click('cr.actions.startAnalysis')
      expect((await screen.findByRole('alert')).textContent).toBe(t(`cr.actions.errors.${code}`))
      await waitFor(() => expect(changeRequestsApi.get).toHaveBeenCalledTimes(2))
    },
  )

  it.each([
    ['VALIDATION_ERROR', 'VALIDATION_ERROR'],
    ['SOMETHING_ELSE', 'generic'],
  ])('shows %s without raw backend text', async (code, key) => {
    load()
    vi.mocked(changeRequestsApi.reject).mockRejectedValue(failure(code))
    await renderAs('admin')
    click('cr.actions.reject')
    fireEvent.change(reasonBox(), { target: { value: 'No' } })
    click('cr.actions.rejectConfirm')
    expect((await screen.findByRole('alert')).textContent).toBe(t(`cr.actions.errors.${key}`))
    expect(changeRequestsApi.get).toHaveBeenCalledTimes(1)
  })
})

describe('owner withdraw (US-25)', () => {
  it.each<[ProjectStep, boolean]>([
    ['REQUIREMENT_ANALYSIS', true],
    ['CONFIRM_PRICE_ESTIMATING', true],
    ['CONFIRM_PRICE_WAITING_CONFIRMATION', true],
    ['CONFIRM_PRICE_RE_ESTIMATE', true],
    ['CONFIRM_CONTRACT_GENERATING', true],
    ['CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN', true],
    ['CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION', true],
    ['CONFIRM_CONTRACT_SIGNED', false],
  ])('at step %s is offered: %s', async (step, offered) => {
    load({ step })
    await renderAs('app')
    expect(!!button('cr.actions.withdraw')).toBe(offered)
  })

  it('is not offered to an admin', async () => {
    load()
    await renderAs('admin')
    expect(button('cr.actions.withdraw')).toBeNull()
  })

  it('does nothing when the dialog is dismissed', async () => {
    load()
    await renderAs('app')
    click('cr.actions.withdraw')
    expect(screen.getByRole('dialog').textContent).toContain(t('cr.actions.withdrawBody'))
    click('cr.actions.dismiss')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(changeRequestsApi.withdraw).not.toHaveBeenCalled()
  })

  it('withdraws after confirmation and becomes read-only', async () => {
    load()
    vi.mocked(changeRequestsApi.withdraw).mockResolvedValue(
      ok({ status: 'CANCELLED', cancelReason: 'Withdrawn by customer' }),
    )
    await renderAs('app')
    click('cr.actions.withdraw')
    click('cr.actions.withdrawConfirm')
    expect(await screen.findByText(t('cr.detail.withdrawn'))).toBeTruthy()
    expect(changeRequestsApi.withdraw).toHaveBeenCalledWith('c1')
    expect(screen.queryByTestId('cr-actions')).toBeNull()
    const link = screen.getByRole('link', { name: t('cr.actions.createNew') })
    expect(link.getAttribute('href')).toBe('/app/projects/p1?tab=change-requests')
  })

  it('has no create link for a closed CR of a cancelled project', async () => {
    load({ status: 'REJECTED', projectCancelled: true })
    await renderAs('app')
    expect(screen.queryByRole('link', { name: t('cr.actions.createNew') })).toBeNull()
  })

  it('reports a refusal and reloads', async () => {
    load()
    vi.mocked(changeRequestsApi.withdraw).mockRejectedValue(failure('CHANGE_REQUEST_CLOSED'))
    await renderAs('app')
    click('cr.actions.withdraw')
    click('cr.actions.withdrawConfirm')
    expect((await screen.findByRole('alert')).textContent).toBe(
      t('cr.actions.errors.CHANGE_REQUEST_CLOSED'),
    )
    await waitFor(() => expect(changeRequestsApi.get).toHaveBeenCalledTimes(2))
  })
})

describe('admin price panel (US-26)', () => {
  const priceBox = () => screen.getByRole('textbox', { name: `${t('cr.actions.price')} (VND) *` })
  const depositBox = () => screen.getByRole('textbox', { name: `${t('cr.deposit')} (VND)` })
  const type = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } })
  const estimating = { step: 'CONFIRM_PRICE_ESTIMATING' as const }

  it.each<[ProjectStep, boolean]>([
    ['REQUIREMENT_ANALYSIS', false],
    ['CONFIRM_PRICE_ESTIMATING', true],
    ['CONFIRM_PRICE_WAITING_CONFIRMATION', true],
    ['CONFIRM_PRICE_RE_ESTIMATE', true],
    ['CONFIRM_CONTRACT_GENERATING', false],
  ])('at step %s has a form: %s', async (step, shown) => {
    load({ step })
    await renderAs('admin')
    expect(screen.queryAllByRole('textbox')).toHaveLength(shown ? 2 : 0)
  })

  it('is locked after confirmation', async () => {
    load({ step: 'CONFIRM_CONTRACT_GENERATING', price: 100 })
    await renderAs('admin')
    expect(screen.getByText(t('cr.actions.locked'))).toBeTruthy()
  })

  it('validates the amounts and sends the deposit as 0 by default', async () => {
    load(estimating)
    vi.mocked(changeRequestsApi.setPrice).mockResolvedValue(
      ok({ ...estimating, step: 'CONFIRM_PRICE_WAITING_CONFIRMATION', price: 5000000 }),
    )
    await renderAs('admin')
    const send = () => screen.getByRole('button', { name: t('cr.actions.send') })
    expect(depositBox()).toHaveProperty('value', '0')
    expect(send()).toHaveProperty('disabled', true)

    const error = () => screen.getByRole('alert').textContent
    type(priceBox(), '0')
    expect(error()).toBe(t('cr.actions.errors.PRICE_NOT_POSITIVE'))
    type(priceBox(), '10.000.000.000')
    expect(error()).toBe(t('cr.actions.errors.PRICE_OUT_OF_RANGE'))
    type(priceBox(), '1000,5')
    expect(error()).toBe(t('cr.actions.errors.INVALID_AMOUNT'))
    type(priceBox(), '1000')
    type(depositBox(), '1001')
    expect(error()).toBe(t('cr.actions.errors.INVALID_DEPOSIT'))
    expect(send()).toHaveProperty('disabled', true)

    type(priceBox(), '5000000')
    type(depositBox(), '')
    fireEvent.click(send())
    expect(await screen.findByRole('button', { name: t('cr.actions.resend') })).toBeTruthy()
    expect(changeRequestsApi.setPrice).toHaveBeenCalledWith('c1', 5000000, 0)
    expect(priceBox()).toHaveProperty('value', '5.000.000')
  })

  it('maps a server error', async () => {
    load({ ...estimating, price: 100 })
    vi.mocked(changeRequestsApi.setPrice).mockRejectedValue(failure('PRICE_ALREADY_CONFIRMED', 409))
    await renderAs('admin')
    fireEvent.click(screen.getByRole('button', { name: t('cr.actions.resend') }))
    expect((await screen.findByRole('alert')).textContent).toBe(
      t('cr.actions.errors.PRICE_ALREADY_CONFIRMED'),
    )
    await waitFor(() => expect(changeRequestsApi.get).toHaveBeenCalledTimes(2))
  })
})

describe('owner price review (US-26)', () => {
  const waiting = {
    step: 'CONFIRM_PRICE_WAITING_CONFIRMATION' as const,
    price: 5000000,
    deposit: 1000000,
  }

  it('is offered only while the price waits for confirmation', async () => {
    load({ ...waiting, step: 'CONFIRM_PRICE_RE_ESTIMATE' })
    await renderAs('app')
    expect(button('cr.actions.confirm')).toBeNull()
  })

  it.each([
    ['cr.actions.confirm', 'CONFIRMED'],
    ['cr.actions.reEstimate', 'RE_ESTIMATE'],
  ])('%s sends the displayed values', async (key, status) => {
    load(waiting)
    vi.mocked(changeRequestsApi.decidePrice).mockResolvedValue(
      ok({ ...waiting, step: 'CONFIRM_PRICE_RE_ESTIMATE' }),
    )
    await renderAs('app')
    click(key)
    // The re-estimate asks for a confirmation (G4: no reason field).
    if (status === 'RE_ESTIMATE') click('changeRequest.reEstimateSend')
    await waitFor(() => expect(button('cr.actions.confirm')).toBeNull())
    expect(changeRequestsApi.decidePrice).toHaveBeenCalledWith('c1', status, 5000000, 1000000)
  })

  it('re-estimate dialog has no reason field and can be cancelled', async () => {
    load(waiting)
    await renderAs('app')
    click('cr.actions.reEstimate')
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.queryByRole('textbox')).toBeNull()
    click('cr.form.cancel')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(changeRequestsApi.decidePrice).not.toHaveBeenCalled()
  })

  it('reloads on PRICE_CHANGED and needs a new click with the new values', async () => {
    load(waiting)
    vi.mocked(changeRequestsApi.decidePrice)
      .mockRejectedValueOnce(failure('PRICE_CHANGED', 409))
      .mockResolvedValueOnce(ok({ ...waiting, step: 'CONFIRM_CONTRACT_GENERATING' }))
    await renderAs('app')
    load({ ...waiting, price: 7000000, deposit: 2000000 })
    click('cr.actions.confirm')
    expect((await screen.findByRole('alert')).textContent).toBe(
      t('cr.actions.errors.PRICE_CHANGED'),
    )
    expect((await screen.findAllByText('7.000.000 VND')).length).toBeGreaterThan(0)
    expect(screen.queryByText('5.000.000 VND')).toBeNull()
    expect(changeRequestsApi.decidePrice).toHaveBeenCalledTimes(1)

    await waitFor(() =>
      expect(screen.getByRole('button', { name: t('cr.actions.confirm') })).toHaveProperty(
        'disabled',
        false,
      ),
    )
    click('cr.actions.confirm')
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    expect(changeRequestsApi.decidePrice).toHaveBeenLastCalledWith(
      'c1',
      'CONFIRMED',
      7000000,
      2000000,
    )
  })
})
