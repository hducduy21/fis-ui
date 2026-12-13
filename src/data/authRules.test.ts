import { describe, expect, it } from 'vitest'
import { makeT } from './i18n'
import {
  PHONE_INPUT_PATTERN,
  authErrorMessage,
  fieldErrorsOf,
  isValidAccountPhone,
  localizeFieldErrors,
  registerPasswordError,
} from './authRules'

describe('registerPasswordError', () => {
  it('rejects 7 characters', () => expect(registerPasswordError('a'.repeat(7))).toBe('tooShort'))
  it('accepts 8 characters', () => expect(registerPasswordError('a'.repeat(8))).toBeNull())
  it('accepts 72 and rejects 73 characters', () => {
    expect(registerPasswordError('a'.repeat(72))).toBeNull()
    expect(registerPasswordError('a'.repeat(73))).toBe('tooLong')
  })
})

describe('PHONE_INPUT_PATTERN', () => {
  const re = new RegExp(`^(?:${PHONE_INPUT_PATTERN})$`)
  it('matches the backend pattern', () => {
    expect(re.test('+84 912-345.678')).toBe(true)
    expect(re.test('12345')).toBe(false)
    expect(re.test('(0912) 345678')).toBe(false)
  })
})

describe('fieldErrorsOf', () => {
  it('reads data.fieldErrors of an axios error', () => {
    const err = {
      isAxiosError: true,
      response: { status: 400, data: { data: { fieldErrors: { password: 'size' } } } },
    }
    expect(fieldErrorsOf(err)).toEqual({ password: 'size' })
  })
  it('returns {} for other errors', () => {
    expect(fieldErrorsOf(new Error('x'))).toEqual({})
    expect(fieldErrorsOf({ isAxiosError: true, response: { status: 500, data: {} } })).toEqual({})
  })
})

describe('isValidAccountPhone (BUG-053)', () => {
  it('accepts 8 and 20 characters like the backend', () => {
    expect(isValidAccountPhone('12345678')).toBe(true)
    expect(isValidAccountPhone('1'.repeat(20))).toBe(true)
    expect(isValidAccountPhone('+84 912-345.678')).toBe(true)
  })
  it('rejects 7 or 21 characters and other symbols', () => {
    expect(isValidAccountPhone('1234567')).toBe(false)
    expect(isValidAccountPhone('1'.repeat(21))).toBe(false)
    expect(isValidAccountPhone('(0912) 345678')).toBe(false)
    expect(isValidAccountPhone('abcdefgh')).toBe(false)
  })
})

describe('localized server errors (BUG-056)', () => {
  const tVi = makeT('vi')
  it('maps known codes and falls back to a generic message', () => {
    expect(authErrorMessage('INVALID_CREDENTIALS', tVi)).toBe('Email hoặc mật khẩu không đúng.')
    expect(authErrorMessage('EMAIL_ALREADY_EXISTS', tVi)).toBe(tVi('authErrors.code.EMAIL_ALREADY_EXISTS'))
    expect(authErrorMessage('SOMETHING_NEW', tVi)).toBe(tVi('authErrors.generic'))
    expect(authErrorMessage(undefined, tVi)).toBe(tVi('authErrors.generic'))
  })
  it('replaces backend reasons with localized field messages', () => {
    const out = localizeFieldErrors({ password: 'must be at most 72 bytes', other: 'bad' }, tVi)
    expect(out.password).toBe(tVi('authErrors.field.password'))
    expect(out.other).toBe(tVi('authErrors.field.generic'))
    expect(Object.values(out).join(' ')).not.toMatch(/must be|bad/)
  })
})
