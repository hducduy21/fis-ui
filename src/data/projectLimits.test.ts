import { describe, expect, it } from 'vitest'
import { BUDGET_MAX, CHAT_MAX, WIZARD_ERROR_FIELDS, cleanFeatures, fieldErrorsText, isBudgetOutOfRange, localizeProjectFieldErrors, maxLengthOf, stepOfField } from './projectLimits'
import { makeT } from './i18n'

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
    // The budget input is on the project step (1), not the details step.
    expect(stepOfField('budget')).toBe(1)
    expect(stepOfField('contractType')).toBe(3)
  })

  it('maps server keys (JSON names, list items under `features`) to steps', () => {
    expect(stepOfField('features')).toBe(2)
    expect(stepOfField('links.designLink')).toBe(2)
    expect(stepOfField('entityPhone')).toBe(0)
    expect(stepOfField('entityUserPosition')).toBe(0)
    expect(stepOfField('type')).toBe(1)
    expect(stepOfField('budget')).toBe(1)
  })

  it('localizes server field errors per field, never the raw backend text (BUG-062)', () => {
    const en = makeT('en')
    const vi = makeT('vi')
    const out = localizeProjectFieldErrors({ description: 'is required', 'features[3]': 'must not be blank', foo: 'bad' }, en)
    expect(out).toEqual({
      description: en('projectErrors.field.description'),
      features: en('projectErrors.field.features'),
      foo: en('projectErrors.field.generic'),
    })
    expect(Object.values(out).join(' ')).not.toMatch(/is required|must not be blank/)
    expect(localizeProjectFieldErrors({ name: 'x' }, vi).name).toBe(vi('projectErrors.field.name'))
    expect(vi('projectErrors.field.name')).not.toBe(en('projectErrors.field.name'))
  })

  it('has a translation for every wizard error field in both languages', () => {
    for (const lang of ['en', 'vi'] as const) {
      const tr = makeT(lang)
      for (const f of [...WIZARD_ERROR_FIELDS, 'generic']) {
        expect(tr(`projectErrors.field.${f}`)).not.toBe(`projectErrors.field.${f}`)
      }
      expect(tr('projectErrors.summary')).not.toBe('projectErrors.summary')
    }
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
