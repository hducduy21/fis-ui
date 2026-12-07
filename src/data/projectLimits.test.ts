import { describe, expect, it } from 'vitest'
import { BUDGET_MAX, CHAT_MAX, isBudgetOutOfRange, maxLengthOf, stepOfField } from './projectLimits'

describe('projectLimits', () => {
  it('mirrors SD §9 sizes', () => {
    expect(CHAT_MAX).toBe(5000)
    expect(maxLengthOf('name')).toBe(255)
    expect(maxLengthOf('description')).toBe(10000)
    expect(maxLengthOf('entityAddress')).toBe(500)
    expect(maxLengthOf('entityTaxId')).toBe(50)
    expect(maxLengthOf('entityTimezone')).toBe(64)
    expect(maxLengthOf('currentWebsiteUrl')).toBe(2048)
    expect(maxLengthOf('styleDescription')).toBe(5000)
    expect(maxLengthOf('expectedUsers')).toBe(500)
    expect(maxLengthOf('boardLink')).toBe(2048)
    expect(maxLengthOf('unknown')).toBeUndefined()
  })

  it('checks the budget range', () => {
    expect(isBudgetOutOfRange(undefined)).toBe(false)
    expect(isBudgetOutOfRange(0)).toBe(false)
    expect(isBudgetOutOfRange(BUDGET_MAX)).toBe(false)
    expect(isBudgetOutOfRange(-1)).toBe(true)
    expect(isBudgetOutOfRange(BUDGET_MAX + 1)).toBe(true)
  })

  it('maps fields to wizard steps', () => {
    expect(stepOfField('entityEmail')).toBe(0)
    expect(stepOfField('name')).toBe(1)
    expect(stepOfField('features[0]')).toBe(2)
    expect(stepOfField('budget')).toBe(2)
  })
})
