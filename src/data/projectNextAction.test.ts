import { describe, expect, it } from 'vitest'
import type { ProjectStep } from '../api/types'
import { makeT } from './i18n'
import { filterCounts, filterProjects, nextActionOf } from './projectNextAction'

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

describe('nextActionOf', () => {
  it.each(['vi', 'en'] as const)('has a %s text for every step', (lang) => {
    const t = makeT(lang)
    for (const step of STEPS) {
      const { key } = nextActionOf(step, 'ACTIVE')
      expect(key).not.toBeNull()
      expect(t(key as string)).not.toBe(key)
    }
  })

  it('flags the steps where the customer acts', () => {
    expect(nextActionOf('CONFIRM_PRICE_WAITING_CONFIRMATION', 'ACTIVE').byCustomer).toBe(true)
    expect(nextActionOf('BUILD', 'ACTIVE').byCustomer).toBe(false)
  })

  it('has no next action once completed or cancelled', () => {
    expect(nextActionOf('HANDOVER', 'COMPLETED').key).toBeNull()
    expect(nextActionOf('BUILD', 'CANCELLED').key).toBeNull()
  })

  it('returns null for an unknown step', () => {
    expect(nextActionOf('FUTURE' as ProjectStep, 'ACTIVE').key).toBeNull()
  })
})

describe('filters', () => {
  const list = [
    { status: 'ACTIVE' as const },
    { status: 'ACTIVE' as const },
    { status: 'COMPLETED' as const },
    { status: 'CANCELLED' as const },
  ]
  it('counts match the filtered rows', () => {
    const counts = filterCounts(list)
    expect(counts).toEqual({ all: 4, active: 2, done: 1 })
    expect(filterProjects(list, 'active')).toHaveLength(counts.active)
    expect(filterProjects(list, 'done')).toHaveLength(counts.done)
    expect(filterProjects(list, 'all')).toHaveLength(counts.all)
  })
})

describe('handed-over filter (BUG-110)', () => {
  const list = [
    { status: 'COMPLETED' as const, step: 'HANDOVER' as const },
    { status: 'COMPLETED' as const, step: 'BUILD' as const },
    { status: 'COMPLETED' as const, step: 'CONFIRM_PRICE_ESTIMATING' as const },
    { status: 'ACTIVE' as const, step: 'HANDOVER' as const },
  ]
  it('lists only COMPLETED projects at the HANDOVER stage, counts consistent', () => {
    expect(filterProjects(list, 'done')).toEqual([list[0]])
    expect(filterCounts(list)).toEqual({ all: 4, active: 1, done: 1 })
  })
})
