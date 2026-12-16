import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ChangeRequestDetail } from '../../api/types'
import { makeT } from '../../data/i18n'
import { PriceForm } from '../PriceForm'
import { AdminPricePanel } from './AdminPricePanel'

vi.mock('../../api/changeRequests', () => ({ changeRequestsApi: { setPrice: vi.fn() } }))

const t = makeT('en')
const cr = {
  id: 'c1',
  status: 'ACTIVE',
  step: 'CONFIRM_PRICE_ESTIMATING',
  stage: 'CONFIRM',
  price: null,
  deposit: null,
  currency: 'VND',
} as unknown as ChangeRequestDetail

const input = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name })
const type = (element: HTMLElement, value: string) =>
  fireEvent.change(element, { target: { value } })

describe('price inputs reject unreadable amounts (BUG-090)', () => {
  afterEach(cleanup)

  it.each(['-1', '100.5'])('CR price and deposit keep %s and block sending', (bad) => {
    const noop = () => {}
    render(
      <AdminPricePanel
        cr={cr}
        t={t}
        reloading={false}
        onStart={noop}
        onUpdated={noop}
        onError={noop}
      />,
    )
    const price = input(`${t('cr.actions.price')} (VND) *`)
    const deposit = input(`${t('cr.deposit')} (VND)`)
    const send = screen.getByRole<HTMLButtonElement>('button', { name: t('cr.actions.send') })

    type(price, bad)
    expect(price.value).toBe(bad)
    expect(price.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByRole('alert').textContent).toBe(t('cr.actions.errors.INVALID_AMOUNT'))
    expect(send.disabled).toBe(true)

    type(price, '5000')
    type(deposit, bad)
    expect(deposit.value).toBe(bad)
    expect(deposit.getAttribute('aria-invalid')).toBe('true')
    expect(price.getAttribute('aria-invalid')).toBe('false')
    expect(send.disabled).toBe(true)
  })

  it('project price form shows a field error for a negative price', () => {
    render(
      <PriceForm
        currency="VND"
        price={null}
        developmentDays={5}
        busy={false}
        t={t}
        onSubmit={vi.fn()}
      />,
    )
    const price = input(t('admin.projects.setPriceTitle'))
    type(price, '-1')
    expect(price.value).toBe('-1')
    expect(screen.getByRole('alert').textContent).toBe(t('money.errorInvalidAmount'))
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: t('admin.projects.setPrice') })
        .disabled,
    ).toBe(true)
  })
})
