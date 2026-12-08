import { describe, expect, it } from 'vitest'
import { BUDGET_MAX, CHAT_MAX, cleanFeatures, fieldErrorsText, isBudgetOutOfRange, maxLengthOf, stepOfField } from './projectLimits'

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

  it('maps server keys (JSON names, list items under `features`) to steps', () => {
    expect(stepOfField('features')).toBe(2)
    expect(stepOfField('links.designLink')).toBe(2)
    expect(stepOfField('entityPhone')).toBe(0)
    expect(stepOfField('entityUserPosition')).toBe(0)
    expect(stepOfField('type')).toBe(1)
    expect(stepOfField('budget')).toBe(2)
  })

  it('has limits for phone and position', () => {
    expect(maxLengthOf('entityPhone')).toBe(20)
    expect(maxLengthOf('entityUserPosition')).toBe(255)
  })

  it('never emits blank, untrimmed or more than 50 features', () => {
    expect(cleanFeatures([' a ', '', '   ', 'b'])).toEqual(['a', 'b'])
    expect(cleanFeatures(Array.from({ length: 60 }, (_, i) => `f${i}`))).toHaveLength(50)
  })

  it('formats server field errors one per line', () => {
    expect(fieldErrorsText({ name: 'is required', 'links.designLink': 'too long' })).toBe('name: is required\nlinks.designLink: too long')
  })
})
