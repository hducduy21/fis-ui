import { describe, expect, it } from 'vitest'
import type { ProjectStep } from '../../api/types'
import { defaultTabFor, isProjectTab } from './tabs'

describe('defaultTabFor', () => {
  it.each([
    ['REQUIREMENT_ANALYSIS', 'info'],
    ['CONFIRM_PRICE_ESTIMATING', 'info'],
    ['CONFIRM_PRICE_WAITING_CONFIRMATION', 'info'],
    ['CONFIRM_PRICE_CONFIRMED', 'info'],
    ['CONFIRM_CONTRACT_GENERATING', 'contract'],
    ['CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN', 'contract'],
    ['CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION', 'contract'],
    ['CONFIRM_CONTRACT_SIGNED', 'contract'],
    ['BUILD', 'progress'],
    ['HANDOVER', 'progress'],
    ['SOMETHING_NEW', 'info'],
  ])('%s -> %s', (step, tab) => {
    expect(defaultTabFor(step as ProjectStep)).toBe(tab)
  })

  it('rejects unknown tab values', () => {
    expect(isProjectTab('contract')).toBe(true)
    expect(isProjectTab('files')).toBe(false)
    expect(isProjectTab(null)).toBe(false)
  })
})
