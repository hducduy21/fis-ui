import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../../../api/admin'
import type { ClientSummaryResponse } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { ScreenAdminClients } from './Clients'

vi.mock('../../../api/admin', () => ({ adminApi: { clients: vi.fn() } }))

const t = makeT('en')

async function show(byCurrency: ClientSummaryResponse['byCurrency']) {
  const client = {
    id: '1',
    fullName: 'Lan',
    email: 'lan@example.com',
    createdAt: '2026-01-01T00:00:00Z',
    projectCount: 1,
    activeProjectCount: 1,
    totalPaid: 999,
    byCurrency,
    projects: [],
  } as unknown as ClientSummaryResponse
  vi.mocked(adminApi.clients).mockResolvedValue({ success: true, message: '', data: [client] })
  render(<ScreenAdminClients t={t} />)
  await screen.findByText('Lan')
  return screen.getAllByRole('listitem').map((li) => li.textContent)
}

afterEach(cleanup)

describe('ScreenAdminClients paid totals', () => {
  it('shows VND only', async () => {
    expect(await show({ VND: { totalPaid: 25000000 } })).toEqual(['25.000.000 VND'])
  })

  it('shows one line per currency', async () => {
    expect(await show({ USD: { totalPaid: 1000.5 }, VND: { totalPaid: 500 } })).toEqual([
      '500 VND',
      '1.000,50 USD',
    ])
  })

  it('shows zero VND when there is no data', async () => {
    expect(await show({})).toEqual(['0 VND'])
  })
})
