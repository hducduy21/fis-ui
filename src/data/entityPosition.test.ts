import { describe, expect, it } from 'vitest'
import { entityPositionServerError, isEntityPositionTooLong } from './entityPosition'

describe('entity position', () => {
  it('accepts empty and 255 characters, rejects 256 (after trimming)', () => {
    expect(isEntityPositionTooLong('')).toBe(false)
    expect(isEntityPositionTooLong(` ${'a'.repeat(255)} `)).toBe(false)
    expect(isEntityPositionTooLong('a'.repeat(256))).toBe(true)
  })

  it('reads the field error from a validation response', () => {
    const err = {
      isAxiosError: true,
      response: { data: { data: { fieldErrors: { entityUserPosition: 'too long' } } } },
    }
    expect(entityPositionServerError(err)).toBe('too long')
    expect(entityPositionServerError(new Error('x'))).toBeNull()
  })
})
