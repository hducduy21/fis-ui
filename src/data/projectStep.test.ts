import { describe, expect, it } from 'vitest'
import type { ProjectStep } from '../api/types'
import { makeT } from './i18n'
import {
  addsToStageLabel,
  displayProgress,
  canAdvanceStage,
  canDecidePrice,
  canGenerateContract,
  canSetPrice,
  contractNoticeStep,
  priceStateOf,
  stageFromStep,
  stepLabel,
} from './projectStep'

const STEPS: ProjectStep[] = [
  'REQUIREMENT_ANALYSIS',
  'CONFIRM_PRICE_ESTIMATING',
  'CONFIRM_PRICE_WAITING_CONFIRMATION',
  'CONFIRM_PRICE_CONFIRMED',
  'CONFIRM_PRICE_RE_ESTIMATE',
  'CONFIRM_CONTRACT_GENERATING',
  'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN',
  'CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION',
  'CONFIRM_CONTRACT_AWAITING_ORIVO_SIGN',
  'CONFIRM_CONTRACT_SIGNED',
  'BUILD',
  'HANDOVER',
]
const at = (step: ProjectStep) => ({ step })

describe('price gating', () => {
  it('allows a customer decision only while waiting for confirmation', () => {
    expect(STEPS.filter((s) => canDecidePrice(at(s)))).toEqual([
      'CONFIRM_PRICE_WAITING_CONFIRMATION',
    ])
  })

  it('allows setting the price only before it is confirmed', () => {
    expect(STEPS.filter((s) => canSetPrice(at(s)))).toEqual([
      'CONFIRM_PRICE_ESTIMATING',
      'CONFIRM_PRICE_WAITING_CONFIRMATION',
      'CONFIRM_PRICE_RE_ESTIMATE',
    ])
  })

  it('reports the price as confirmed from CONFIRM_PRICE_CONFIRMED on', () => {
    expect(STEPS.filter((s) => priceStateOf(at(s)) === 'CONFIRMED')).toEqual([
      'CONFIRM_PRICE_CONFIRMED',
      ...STEPS.slice(5),
    ])
    expect(priceStateOf(at('REQUIREMENT_ANALYSIS'))).toBe('ESTIMATING')
    expect(priceStateOf(at('CONFIRM_PRICE_RE_ESTIMATE'))).toBe('RE_ESTIMATE')
  })

  it('offers stage advance only at REQUIREMENT_ANALYSIS and BUILD', () => {
    expect(STEPS.filter((s) => canAdvanceStage(s))).toEqual(['REQUIREMENT_ANALYSIS', 'BUILD'])
  })
})

describe('stageFromStep', () => {
  it('takes the stage from the step prefix', () => {
    expect(STEPS.map(stageFromStep)).toEqual([
      'REQUIREMENTS',
      ...Array<string>(9).fill('CONFIRM'),
      'BUILD',
      'HANDOVER',
    ])
  })

  it('omits the step label only where it repeats the stage', () => {
    expect(STEPS.filter((s) => !addsToStageLabel(s))).toEqual(['BUILD', 'HANDOVER'])
  })
})

describe('contract gating', () => {
  const contract = { number: 'FP-2026-0001', type: 'FIXED_PRICE' as const }
  const active = (step: ProjectStep) => ({ ...at(step), status: 'ACTIVE' as const })

  it('offers generation only at the retryable steps of an active project', () => {
    const generated = (s: ProjectStep) => ({ ...active(s), contract, contractAvailable: true })
    expect(STEPS.filter((s) => canGenerateContract(generated(s)))).toEqual([
      'CONFIRM_PRICE_CONFIRMED',
      'CONFIRM_CONTRACT_GENERATING',
    ])
    expect(canGenerateContract({ ...at('CONFIRM_CONTRACT_GENERATING'), status: 'CANCELLED' })).toBe(
      false,
    )
  })

  it.each([
    ['no record', { contract: null, contractAvailable: false }, true],
    ['no record field', {}, true],
    ['a record without a file', { contract, contractAvailable: false }, true],
    ['a generated file', { contract, contractAvailable: true }, false],
  ])('handles awaiting signature with %s', (_, extra, expected) => {
    const project = { ...active('CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN'), ...extra }
    expect(canGenerateContract(project)).toBe(expected)
    expect(canGenerateContract({ ...project, status: 'CANCELLED' })).toBe(false)
  })

  it('notifies the customer only while generating or awaiting their signature', () => {
    expect(STEPS.filter((s) => contractNoticeStep(active(s)))).toEqual([
      'CONFIRM_CONTRACT_GENERATING',
      'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN',
    ])
    expect(
      contractNoticeStep({ ...at('CONFIRM_CONTRACT_GENERATING'), status: 'CANCELLED' }),
    ).toBeNull()
  })
})

describe('labels', () => {
  it.each(['en', 'vi'] as const)('has a %s label for every step and the CONFIRM stage', (lang) => {
    const t = makeT(lang)
    for (const step of STEPS) expect(stepLabel(step, t)).not.toBe(step)
    expect(t('stage.confirm')).not.toBe('stage.confirm')
    expect(t('dash.stage.confirm')).not.toBe('dash.stage.confirm')
  })

  it('falls back to the raw value for an unknown step', () => {
    expect(stepLabel('BUILD_SOMETHING', makeT('en'))).toBe('BUILD_SOMETHING')
  })
})

describe('displayProgress (BUG-134)', () => {
  it('shows 100 for COMPLETED whatever the stored value, else the stored value', () => {
    expect(displayProgress({ status: 'COMPLETED', progress: 75 })).toBe(100)
    expect(displayProgress({ status: 'ACTIVE', progress: 75 })).toBe(75)
    expect(displayProgress({ status: 'CANCELLED', progress: 30 })).toBe(30)
  })
})
