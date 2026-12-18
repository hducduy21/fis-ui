import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ProjectDetailResponse } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { InfoTab } from './InfoTab'
import type { References } from './useReferences'

const t = makeT('en')
const base = {
  id: 'p1',
  name: 'Shop',
  step: 'REQUIREMENT_ANALYSIS',
  status: 'ACTIVE',
  price: 1000,
  paid: 0,
  currency: 'VND',
  description: 'An online shop',
  entityName: 'ACME',
  featureSpecs: [{ name: 'Checkout', description: 'Pay', acceptance: null }],
  nonFunctional: [],
  recentActivity: [],
} as unknown as ProjectDetailResponse
const refs = (over: Partial<References> = {}): References => ({
  list: [],
  loading: false,
  opening: new Set(),
  uploading: false,
  uploadError: '',
  open: vi.fn(),
  add: vi.fn(),
  ...over,
})

afterEach(cleanup)

describe('InfoTab (US-79)', () => {
  it('never shows the handover-acceptance wording (G3, BUG-117)', () => {
    render(<InfoTab project={{ ...base, step: 'HANDOVER' } as ProjectDetailResponse} refs={refs()} t={t} />)
    expect(screen.queryByText(/accept handover/i)).toBeNull()
    expect(screen.queryByText(t('detail.finalNote'))).toBeNull()
  })

  it('shows description, specs, entity and the empty states of activity and files', () => {
    render(<InfoTab project={base} refs={refs()} t={t} />)
    expect(screen.getByText('An online shop')).toBeTruthy()
    expect(screen.getByText('Checkout')).toBeTruthy()
    expect(screen.getByText(t('specs.nonFunctional.empty'))).toBeTruthy()
    expect(screen.getByText(t('common.noActivity'))).toBeTruthy()
    expect(screen.getByText(t('common.noFiles'))).toBeTruthy()
    expect(screen.getByText('ACME')).toBeTruthy()
    expect(screen.getByText(t('detail.deposit'))).toBeTruthy()
    expect(screen.getByText(t('detail.finalBalance'))).toBeTruthy()
  })

  it('has no spec or entity edit control for the customer (G11) but keeps the file upload', () => {
    render(<InfoTab project={base} refs={refs()} t={t} />)
    expect(screen.queryByRole('button', { name: new RegExp(t('specs.edit')) })).toBeNull()
    expect(screen.queryByText(/Bổ sung thông tin/)).toBeNull()
    expect(screen.getByRole('button', { name: t('projectDetail.info.upload') })).toBeTruthy()
  })

  it('opens a reference and shows an upload error', () => {
    const open = vi.fn()
    render(
      <InfoTab
        project={base}
        refs={refs({
          list: [{ id: 'r1', kind: 'pdf', name: 'brief.pdf', fileSize: '1 MB' } as never],
          uploadError: 'Too big',
          open,
        })}
        t={t}
      />,
    )
    expect(screen.getByRole('alert').textContent).toBe('Too big')
    fireEvent.click(screen.getByRole('button', { name: /brief\.pdf/ }))
    expect(open).toHaveBeenCalledWith('r1')
  })
})
