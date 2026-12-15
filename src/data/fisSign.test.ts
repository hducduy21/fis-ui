import { describe, expect, it } from 'vitest'
import type { ProjectDetailResponse } from '../api/types'
import { fisSignEnabled, fisSignErrorText, showFisSignPanel } from './fisSign'
import { makeT } from './i18n'

const base = { status: 'ACTIVE', step: 'CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION' } as ProjectDetailResponse

describe('fis sign gating', () => {
  it('shows the panel only at the identity step of an active project', () => {
    expect(showFisSignPanel(base)).toBe(true)
    expect(showFisSignPanel({ ...base, step: 'CONFIRM_CONTRACT_SIGNED' })).toBe(false)
    expect(showFisSignPanel({ ...base, status: 'CANCELLED' })).toBe(false)
  })
  it('enables signing only after the request exists', () => {
    expect(fisSignEnabled(base)).toBe(false)
    expect(fisSignEnabled({ ...base, identityVerificationRequestedAt: '2026-12-15T03:00:00Z' })).toBe(true)
  })
  it('maps codes to localized text, generic otherwise', () => {
    const t = makeT('vi')
    expect(fisSignErrorText('IDENTITY_VERIFICATION_NOT_REQUESTED', t)).toBe(
      t('contractView.fisSign.errors.IDENTITY_VERIFICATION_NOT_REQUESTED'),
    )
    expect(fisSignErrorText('WHATEVER', t)).toBe(t('contractView.fisSign.errors.generic'))
  })
})
