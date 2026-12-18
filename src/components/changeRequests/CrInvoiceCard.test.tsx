import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import type { ChangeRequestDetail, ChangeRequestInvoice } from '../../api/types'
import { makeT } from '../../data/i18n'
import { CrInvoiceCard } from './CrInvoiceCard'

describe('CrInvoiceCard titles (BUG-093)', () => {
  afterEach(cleanup)
  const invoice = {
    id: 'i1',
    invoiceNumber: 'INV-1',
    amount: 20000000,
    status: 'PAID',
  } as unknown as ChangeRequestInvoice
  const cr = { currency: 'VND' } as unknown as ChangeRequestDetail

  it('balance card never shows the deposit label', () => {
    render(
      <MemoryRouter>
        <CrInvoiceCard invoice={invoice} kind="balance" cr={cr} area="admin" onPaid={() => {}} t={makeT('vi')} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Hoá đơn số dư' })).toBeTruthy()
    expect(screen.queryByText('Hoá đơn đặt cọc')).toBeNull()
  })
})
