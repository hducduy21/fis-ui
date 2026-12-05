import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { invoicesApi } from '../../api/invoices'
import type { InvoiceResponse } from '../../api/types'
import { makeT } from '../../data/i18n'
import { ScreenPayments } from './Payments'

vi.mock('../../api/invoices', () => ({ invoicesApi: { list: vi.fn(), stats: vi.fn() } }))

const t = makeT('en')
const invoice = (currency: string) =>
  ({
    id: currency,
    invoiceNumber: `INV-${currency}`,
    projectName: 'Shop',
    kind: 'DEPOSIT',
    amount: 2000,
    currency,
    status: 'PENDING',
    createdAt: '2026-01-01T00:00:00Z',
  }) as InvoiceResponse

async function show(currency: string) {
  vi.mocked(invoicesApi.list).mockResolvedValue({
    success: true,
    message: '',
    data: [invoice(currency)],
  })
  vi.mocked(invoicesApi.stats).mockResolvedValue({ success: false, message: '', data: null })
  render(<ScreenPayments t={t} />)
  await screen.findByText(`INV-${currency}`)
}

afterEach(cleanup)

describe('ScreenPayments PayOS action', () => {
  it('offers PayOS for a VND invoice', async () => {
    await show('VND')
    expect(screen.getByRole('button', { name: t('pay.payBtn') })).toBeTruthy()
    expect(screen.getByRole('button', { name: t('pay.payNow') })).toBeTruthy()
  })

  it('hides PayOS for a USD invoice', async () => {
    await show('USD')
    expect(screen.queryByRole('button', { name: t('pay.payBtn') })).toBeNull()
    expect(screen.queryByRole('button', { name: t('pay.payNow') })).toBeNull()
    expect(screen.getAllByText('2.000,00 USD')).toHaveLength(2)
  })
})
