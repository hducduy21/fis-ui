import { describe, expect, it } from 'vitest'
import { PHONE_INPUT_PATTERN, fieldErrorsOf, registerPasswordError } from './authRules'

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
