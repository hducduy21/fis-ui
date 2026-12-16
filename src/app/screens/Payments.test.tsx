import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { invoicesApi } from '../../api/invoices'
import type { InvoiceResponse, InvoiceStatsResponse } from '../../api/types'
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

describe('ScreenPayments CR invoices (US-30)', () => {
  it('shows the CR code on a Change Request deposit', async () => {
    vi.mocked(invoicesApi.list).mockResolvedValue({
      success: true,
      message: '',
      data: [{ ...invoice('VND'), changeRequestCode: 'CR-01' }],
    })
    vi.mocked(invoicesApi.stats).mockResolvedValue({ success: false, message: '', data: null })
    render(<ScreenPayments t={t} />)
    // Invoice table row and upcoming payment card.
    expect(await screen.findAllByText(new RegExp(`${t('pay.typeCrDeposit')} · CR-01`))).toHaveLength(
      2,
    )
  })
})

describe('ScreenPayments totals per currency', () => {
  async function showStats(byCurrency: InvoiceStatsResponse['byCurrency'], currencies: string[]) {
    vi.mocked(invoicesApi.list).mockResolvedValue({
      success: true,
      message: '',
      data: currencies.map((c, i) => ({ ...invoice(c), id: `${i}`, invoiceNumber: `N${i}` })),
    })
    vi.mocked(invoicesApi.stats).mockResolvedValue({
      success: true,
      message: '',
      data: {
        totalPaid: 999,
        upcomingAmount: 999,
        byCurrency,
        totalInvoices: currencies.length,
        upcomingCount: currencies.length,
      },
    })
    render(<ScreenPayments t={t} />)
    await screen.findByText(t('pay.stat_avg_inv'))
    // Stat cards are the only lists on the screen: paid, outstanding, average.
    return screen
      .queryAllByRole('list')
      .map((list) => Array.from(list.children, (li) => li.textContent))
  }

  it('shows VND only', async () => {
    expect(await showStats({ VND: { totalPaid: 300, upcomingAmount: 100 } }, ['VND', 'VND'])).toEqual(
      [['300 VND'], ['100 VND'], ['200 VND']],
    )
  })

  it('averages each currency over its own invoices', async () => {
    const lists = await showStats(
      {
        USD: { totalPaid: 10, upcomingAmount: 0 },
        VND: { totalPaid: 300, upcomingAmount: 300 },
      },
      ['VND', 'VND', 'VND', 'USD'],
    )
    expect(lists).toEqual([
      ['300 VND', '10,00 USD'],
      ['300 VND', '0,00 USD'],
      ['200 VND', '10,00 USD'],
    ])
  })

  it('shows zero totals and no average when there is no data', async () => {
    expect(await showStats({}, [])).toEqual([['0 VND'], ['0 VND']])
    expect(screen.getByText('—')).toBeTruthy()
  })

  it('shows an error instead of zero totals when stats fail', async () => {
    await show('VND')
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.queryByText(t('pay.stat_avg_inv'))).toBeNull()
  })
})
