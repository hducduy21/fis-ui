import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { changeRequestsApi } from '../../../api/changeRequests'
import { projectsApi } from '../../../api/projects'
import type {
  ChangeRequestDetail,
  ContractDocument,
  ProjectDetailResponse,
} from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { ContractDocumentsPanel } from './ContractDocumentsPanel'

vi.mock('../../../api/projects', () => ({ projectsApi: { contractDocuments: vi.fn() } }))
vi.mock('../../../api/changeRequests', () => ({ changeRequestsApi: { get: vi.fn() } }))
vi.mock('../ContractPanel', () => ({ ContractPanel: () => <div>main contract pane</div> }))
vi.mock('../../changeRequests/AppendixSection', () => ({
  AppendixSection: ({ cr }: { cr: ChangeRequestDetail }) => <div>appendix pdf {cr.code}</div>,
}))

const t = makeT('en')
const ok = <T,>(data: T) => ({ success: true, message: '', data })
const project = { id: 'p1', step: 'BUILD', contractAvailable: true } as ProjectDetailResponse
const contract: ContractDocument = {
  type: 'CONTRACT',
  code: 'FP-2026-0001',
  status: 'FULLY_SIGNED',
  generatedAt: '2026-12-01T00:00:00Z',
}
const appendix: ContractDocument = {
  type: 'APPENDIX',
  changeRequestId: 'c1',
  code: 'CR-01',
  title: 'Loyalty points',
  status: 'AWAITING_CUSTOMER_SIGNATURE',
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(projectsApi.contractDocuments).mockResolvedValue(ok([contract, appendix]))
  vi.mocked(changeRequestsApi.get).mockResolvedValue(
    ok({
      id: 'c1',
      code: 'CR-01',
      step: 'BUILD',
      status: 'ACTIVE',
      appendixAvailable: true,
      projectCancelled: false,
    } as ChangeRequestDetail),
  )
})
afterEach(cleanup)

describe('ContractDocumentsPanel v2 (US-79)', () => {
  it('defaults to the main contract and shows its number, date and status', async () => {
    render(
      <MemoryRouter>
        <ContractDocumentsPanel v2 project={project} isOwner t={t} onChanged={vi.fn()} />
      </MemoryRouter>,
    )
    expect(await screen.findByText('main contract pane')).toBeTruthy()
    const rows = within(screen.getByRole('list', { name: t('contractDocs.list') })).getAllByRole(
      'button',
    )
    expect(rows[0].getAttribute('aria-pressed')).toBe('true')
    expect(rows[0].textContent).toContain(t('contractDocs.status.FULLY_SIGNED'))
    expect(rows[1].textContent).toContain('CR-01: Loyalty points')
    const header = screen.getByTestId('contract-document')
    expect(within(header).getAllByText('FP-2026-0001').length).toBeGreaterThan(0)
    expect(header.textContent).toContain(t('contractDocs.status.FULLY_SIGNED'))
  })

  it('opens an appendix when picked', async () => {
    render(
      <MemoryRouter>
        <ContractDocumentsPanel v2 project={project} isOwner t={t} onChanged={vi.fn()} />
      </MemoryRouter>,
    )
    const rows = await screen.findAllByRole('button', { name: /CR-01|Main contract/ })
    fireEvent.click(rows[rows.length - 1])
    expect(await screen.findByText('appendix pdf CR-01')).toBeTruthy()
    expect(screen.queryByText('main contract pane')).toBeNull()
  })
})
