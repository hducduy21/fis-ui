import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { projectsApi } from '../../api/projects'
import { makeT } from '../../data/i18n'
import { ENTITY_TYPE_KEYS } from '../../data/projectOptions'
import { ScreenNewProject } from './NewProject'

vi.mock('../../api/projects', () => ({ projectsApi: { create: vi.fn() } }))

const t = makeT('en')
/** Option cards include a description in their accessible name, so match on the label inside it. */
const click = (label: string) =>
  fireEvent.click(screen.getByRole('button', { name: (name) => name.includes(label) }))
const entity = ENTITY_TYPE_KEYS[0]
const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } })
const position = () => screen.getByLabelText(t('newp_extra.entityPositionLabel'), { exact: false })

function fillEntity(value: string) {
  render(
    <MemoryRouter>
      <ScreenNewProject t={t} />
    </MemoryRouter>,
  )
  click(t(`newp_extra.entityTypes.${entity}.l`))
  type(screen.getByPlaceholderText(t(`newp_extra.entityTypes.${entity}.namePh`)), 'Acme')
  type(screen.getByPlaceholderText('901 234 567'), '901234567')
  type(position(), value)
  click(t('common.continue'))
}

function submitRest() {
  type(screen.getByPlaceholderText('vd. Website bán hàng FIS Studio'), 'Shop')
  type(screen.getByPlaceholderText(t('newp_extra.descPh')), 'A shop')
  click(t('newp_extra.timelines.URGENT.l'))
  click(t('newp.types.website.l'))
  click(t('common.continue'))
  click(t('newp_extra.skipStep'))
  click(t('newp_extra.contracts.FIXED_PRICE.l'))
  click(t('newp_extra.placeOrder'))
}

const sent = () => vi.mocked(projectsApi.create).mock.calls[0][0]

describe('ScreenNewProject entity position', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    window.scrollTo = vi.fn()
    vi.mocked(projectsApi.create).mockResolvedValue({ success: false, message: 'no', data: null })
  })
  afterEach(cleanup)

  it('blocks 256 characters with an error', () => {
    fillEntity('a'.repeat(256))
    expect(screen.getByRole('alert').textContent).toBe(t('newp_extra.entityPositionTooLong'))
    expect(position()).toBeTruthy()
  })

  it('omits an empty position', () => {
    fillEntity('   ')
    submitRest()
    expect(sent()).not.toHaveProperty('entityUserPosition')
  })

  it('sends the trimmed position and shows the server field error', async () => {
    vi.mocked(projectsApi.create).mockRejectedValue({
      isAxiosError: true,
      response: { data: { data: { fieldErrors: { entityUserPosition: 'server says no' } } } },
    })
    fillEntity(' Director ')
    submitRest()
    expect(sent().entityUserPosition).toBe('Director')
    expect((await screen.findByRole('alert')).textContent).toBe('server says no')
  })
})

describe('ScreenNewProject currency', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    window.scrollTo = vi.fn()
    vi.mocked(projectsApi.create).mockResolvedValue({ success: false, message: 'no', data: null })
  })
  afterEach(cleanup)

  it('sends VND by default, even without a budget', () => {
    fillEntity('')
    submitRest()
    expect(sent().budgetCurrency).toBe('VND')
    expect(sent()).not.toHaveProperty('budget')
  })

  it('offers only VND and USD and sends a USD budget with decimals', () => {
    fillEntity('')
    type(screen.getByPlaceholderText('vd. Website bán hàng FIS Studio'), 'Shop')
    type(screen.getByPlaceholderText(t('newp_extra.descPh')), 'A shop')
    click(t('newp_extra.timelines.URGENT.l'))
    click(t('newp.types.website.l'))
    const select = screen.getByRole('combobox', { name: t('money.currency') }) as HTMLSelectElement
    expect(select.value).toBe('VND')
    expect([...select.options].map((o) => o.value)).toEqual(['VND', 'USD'])
    type(select, 'USD')
    type(screen.getByRole('textbox', { name: t('newp_extra.budgetLabel') }), '2000,50')
    click(t('common.continue'))
    click(t('newp_extra.skipStep'))
    click(t('newp_extra.contracts.FIXED_PRICE.l'))
    click(t('newp_extra.placeOrder'))
    expect(sent()).toMatchObject({ budget: 2000.5, budgetCurrency: 'USD' })
  })
})

describe('ScreenNewProject currency', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    window.scrollTo = vi.fn()
    vi.mocked(projectsApi.create).mockResolvedValue({ success: false, message: 'no', data: null })
  })
  afterEach(cleanup)

  it('sends VND by default, even without a budget', () => {
    fillEntity('')
    submitRest()
    expect(sent().budgetCurrency).toBe('VND')
    expect(sent()).not.toHaveProperty('budget')
  })

  it('offers only VND and USD and sends a USD budget with decimals', () => {
    fillEntity('')
    type(screen.getByPlaceholderText('vd. Website bán hàng FIS Studio'), 'Shop')
    type(screen.getByPlaceholderText(t('newp_extra.descPh')), 'A shop')
    click(t('newp_extra.timelines.URGENT.l'))
    click(t('newp.types.website.l'))
    const select = screen.getByRole('combobox', { name: t('money.currency') }) as HTMLSelectElement
    expect(select.value).toBe('VND')
    expect([...select.options].map((o) => o.value)).toEqual(['VND', 'USD'])
    type(select, 'USD')
    type(screen.getByRole('textbox', { name: t('newp_extra.budgetLabel') }), '2000,50')
    click(t('common.continue'))
    click(t('newp_extra.skipStep'))
    click(t('newp_extra.contracts.FIXED_PRICE.l'))
    click(t('newp_extra.placeOrder'))
    expect(sent()).toMatchObject({ budget: 2000.5, budgetCurrency: 'USD' })
  })
  it('limits the name and description length (SD §9)', () => {
    fillEntity('')
    expect(screen.getByPlaceholderText('vd. Website bán hàng FIS Studio').getAttribute('maxlength')).toBe('255')
    expect(screen.getByPlaceholderText(t('newp_extra.descPh')).getAttribute('maxlength')).toBe('10000')
  })

  it('rejects a budget above DECIMAL(12,2) before sending', () => {
    fillEntity('')
    type(screen.getByPlaceholderText('vd. Website bán hàng FIS Studio'), 'Shop')
    type(screen.getByPlaceholderText(t('newp_extra.descPh')), 'A shop')
    click(t('newp_extra.timelines.URGENT.l'))
    click(t('newp.types.website.l'))
    type(screen.getByRole('textbox', { name: t('newp_extra.budgetLabel') }), '99999999999')
    click(t('common.continue'))
    click(t('newp_extra.skipStep'))
    click(t('newp_extra.contracts.FIXED_PRICE.l'))
    click(t('newp_extra.placeOrder'))
    expect(projectsApi.create).not.toHaveBeenCalled()
  })
})
