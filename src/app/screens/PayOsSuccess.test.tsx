import { act, cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invoicesApi } from '../../api/invoices'
import type { InvoiceResponse, InvoiceStatus } from '../../api/types'
import { makeT } from '../../data/i18n'
import { PAYOS_POLL_INTERVAL_MS, PAYOS_POLL_TIMEOUT_MS } from '../../hooks/usePayOsInvoiceStatus'
import { PayOsCancel } from './PayOsCancel'
import { PayOsSuccess } from './PayOsSuccess'

vi.mock('../../api/invoices', () => ({ invoicesApi: { list: vi.fn() } }))
const list = vi.mocked(invoicesApi.list)

function invoice(status: InvoiceStatus): InvoiceResponse {
  return {
    id: 'inv-1',
    invoiceNumber: 'INV-0001',
    projectName: 'P',
    projectCode: 'PC',
    kind: 'DEPOSIT',
    amount: 1000,
    currency: 'VND',
    status,
    orderCode: 900102,
    paymentMethod: null,
    paidAt: null,
    dueAt: null,
    createdAt: '',
  }
}
function respond(status: InvoiceStatus) {
  return { success: true, message: '', data: [invoice(status)] }
}

const URL = '/app/payos/success?code=00&id=TEST&cancel=false&status=PAID&orderCode=900102'

function renderSuccess(lang: 'en' | 'vi' = 'en', url = URL) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <PayOsSuccess t={makeT(lang)} />
    </MemoryRouter>,
  )
}

/** Lets pending promises settle and advances fake time. */
async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

describe('PayOsSuccess (BUG-067)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    list.mockReset()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('requests the invoice and shows "processing" while PENDING, despite status=PAID in the URL', async () => {
    list.mockResolvedValue(respond('PENDING') as never)
    renderSuccess()
    await advance(0)
    expect(list).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Confirming your payment…')).toBeTruthy()
    expect(screen.queryByText(/marked as paid/)).toBeNull()
  })

  it('polls until the invoice is PAID, then shows paid and stops', async () => {
    list
      .mockResolvedValueOnce(respond('PENDING') as never)
      .mockResolvedValueOnce(respond('PENDING') as never)
    list.mockResolvedValue(respond('PAID') as never)
    renderSuccess()
    await advance(0)
    await advance(PAYOS_POLL_INTERVAL_MS)
    expect(screen.queryByText(/marked as paid/)).toBeNull()
    await advance(PAYOS_POLL_INTERVAL_MS)
    expect(screen.getByText('Invoice INV-0001 has been marked as paid.')).toBeTruthy()
    const calls = list.mock.calls.length
    await advance(PAYOS_POLL_INTERVAL_MS * 3)
    expect(list.mock.calls.length).toBe(calls)
  })

  it('stops after the timeout with a fallback linking to the invoice', async () => {
    list.mockResolvedValue(respond('PENDING') as never)
    renderSuccess()
    await advance(PAYOS_POLL_TIMEOUT_MS + PAYOS_POLL_INTERVAL_MS)
    expect(screen.getByText('Payment is still processing')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'View invoice' }).getAttribute('href')).toBe(
      '/app/payments',
    )
    const calls = list.mock.calls.length
    expect(calls).toBeGreaterThan(10)
    expect(calls).toBeLessThanOrEqual(PAYOS_POLL_TIMEOUT_MS / PAYOS_POLL_INTERVAL_MS + 2)
    await advance(PAYOS_POLL_INTERVAL_MS * 4)
    expect(list.mock.calls.length).toBe(calls)
  })

  it('keeps polling through request errors', async () => {
    list.mockRejectedValueOnce(new Error('network'))
    list.mockResolvedValue(respond('PAID') as never)
    renderSuccess()
    await advance(0)
    expect(screen.getByText('Confirming your payment…')).toBeTruthy()
    await advance(PAYOS_POLL_INTERVAL_MS)
    expect(screen.getByText('Payment successful')).toBeTruthy()
  })

  it('unknown order code: no paid claim, fallback', async () => {
    list.mockResolvedValue(respond('PAID') as never)
    renderSuccess('en', '/app/payos/success?orderCode=1')
    await advance(0)
    expect(screen.getByText('We could not check this payment')).toBeTruthy()
    expect(screen.queryByText(/marked as paid/)).toBeNull()
  })

  it('finds the invoice by orderCode with empty storage (fresh browser)', async () => {
    expect(localStorage.length).toBe(0)
    list.mockResolvedValue(respond('PAID') as never)
    renderSuccess()
    await advance(0)
    expect(screen.getByText('Invoice INV-0001 has been marked as paid.')).toBeTruthy()
  })

  it('replaced code (invoice now has another orderCode): fallback, never paid', async () => {
    list.mockResolvedValue({
      success: true,
      message: '',
      data: [{ ...invoice('PAID'), orderCode: 900200 }],
    } as never)
    renderSuccess()
    await advance(0)
    expect(screen.getByText('We could not check this payment')).toBeTruthy()
    expect(screen.queryByText(/marked as paid/)).toBeNull()
  })

  it('invoices without orderCode never match', async () => {
    list.mockResolvedValue({
      success: true,
      message: '',
      data: [{ ...invoice('PAID'), orderCode: null }],
    } as never)
    renderSuccess()
    await advance(0)
    expect(screen.getByText('We could not check this payment')).toBeTruthy()
  })

  it('is localized in Vietnamese (BUG-069)', async () => {
    list.mockResolvedValue(respond('PAID') as never)
    renderSuccess('vi')
    expect(screen.getByText('Đang xác nhận thanh toán…')).toBeTruthy()
    await advance(0)
    expect(screen.getByText('Thanh toán thành công')).toBeTruthy()
    expect(screen.getByText('Mã đơn #900102')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Quay lại Thanh toán' })).toBeTruthy()
  })
})

describe('PayOsCancel (BUG-069)', () => {
  afterEach(cleanup)

  it.each([
    ['en', 'Payment cancelled', 'Back to payments'],
    ['vi', 'Đã huỷ thanh toán', 'Quay lại Thanh toán'],
  ] as const)('%s', (lang, title, back) => {
    render(
      <MemoryRouter initialEntries={['/app/payos/cancel?orderCode=5']}>
        <PayOsCancel t={makeT(lang)} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: title })).toBeTruthy()
    expect(screen.getByRole('link', { name: back }).getAttribute('href')).toBe('/app/payments')
  })
})
