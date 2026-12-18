import { describe, expect, it } from 'vitest'
import {
  CR_FILE_SIZE_MAX,
  canCreateChangeRequest,
  changeRequestFilesError,
  changeRequestSubmitErrors,
  validateChangeRequestText,
} from './changeRequest'
import { makeT } from './i18n'

const t = makeT('en')
const file = (type: string, size = 10) => {
  const f = new File(['x'], 'a', { type })
  Object.defineProperty(f, 'size', { value: size })
  return f
}
const rejected = (code: string, fieldErrors?: Record<string, string>) => ({
  isAxiosError: true,
  response: { status: 400, data: { code, message: 'raw backend text', data: { fieldErrors } } },
})

describe('canCreateChangeRequest', () => {
  it.each([
    ['REQUIREMENT_ANALYSIS', 'ACTIVE', false],
    ['CONFIRM_PRICE_ESTIMATING', 'ACTIVE', false],
    ['BUILD', 'ACTIVE', true],
    ['BUILD', 'COMPLETED', true],
    ['BUILD', 'CANCELLED', false],
    ['HANDOVER', 'ACTIVE', true],
    ['HANDOVER', 'COMPLETED', true],
    ['HANDOVER', 'CANCELLED', false],
  ] as const)('%s / %s -> %s', (step, status, expected) => {
    expect(canCreateChangeRequest({ step, status })).toBe(expected)
  })
})

describe('validation', () => {
  it('checks the trimmed title and description bounds', () => {
    expect(validateChangeRequestText('  ', '', t)).toEqual({
      title: t('cr.errors.titleRequired'),
      description: t('cr.errors.descriptionRequired'),
    })
    expect(validateChangeRequestText(` ${'a'.repeat(255)} `, 'b'.repeat(10000), t)).toEqual({})
    expect(validateChangeRequestText('a'.repeat(256), 'b'.repeat(10001), t)).toEqual({
      title: t('cr.errors.titleTooLong'),
      description: t('cr.errors.descriptionTooLong'),
    })
  })

  it('mirrors the file rules', () => {
    const png = file('image/png', CR_FILE_SIZE_MAX)
    expect(changeRequestFilesError(Array<File>(10).fill(png), t)).toBeNull()
    expect(changeRequestFilesError(Array<File>(11).fill(png), t)).toBe(
      t('cr.errors.TOO_MANY_FILES'),
    )
    expect(changeRequestFilesError([file('image/png', 0)], t)).toBe(
      t('cr.errors.NO_FILES_PROVIDED'),
    )
    expect(changeRequestFilesError([file('image/png', CR_FILE_SIZE_MAX + 1)], t)).toBe(
      t('cr.errors.FILE_TOO_LARGE'),
    )
    expect(changeRequestFilesError([file('text/html')], t)).toBe(t('cr.errors.INVALID_FILE_TYPE'))
  })
})

describe('changeRequestSubmitErrors', () => {
  it('puts validation errors under their fields', () => {
    expect(changeRequestSubmitErrors(rejected('VALIDATION_ERROR', { title: 'x' }), t)).toEqual({
      title: t('cr.errors.titleInvalid'),
    })
  })

  it.each(['TOO_MANY_FILES', 'FILE_TOO_LARGE', 'INVALID_FILE_TYPE', 'NO_FILES_PROVIDED'])(
    'maps %s to the files field',
    (code) => {
      expect(changeRequestSubmitErrors(rejected(code), t)).toEqual({
        files: t(`cr.errors.${code}`),
      })
    },
  )

  it.each(['CHANGE_REQUEST_NOT_ALLOWED', 'PROJECT_CANCELLED'])('maps %s to the form', (code) => {
    expect(changeRequestSubmitErrors(rejected(code), t)).toEqual({ form: t(`cr.errors.${code}`) })
  })

  it('never shows unknown backend text', () => {
    for (const err of [rejected('OTHER'), rejected('VALIDATION_ERROR'), new Error('boom')]) {
      expect(changeRequestSubmitErrors(err, t)).toEqual({ form: t('cr.errors.generic') })
    }
  })
})
