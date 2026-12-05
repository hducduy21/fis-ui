import { describe, expect, it } from 'vitest'
import { canSign, toSignRequest, validatePlace, type SignState } from './signature'

const valid: SignState = {
  ready: true,
  signature: 'data:image/png;base64,AAA',
  agreed: true,
  place: 'Đà Nẵng',
}

describe('signature rules', () => {
  it.each<[string, Partial<SignState>, boolean]>([
    ['everything given', {}, true],
    ['signer info not ready', { ready: false }, false],
    ['empty canvas', { signature: null }, false],
    ['not agreed', { agreed: false }, false],
    ['empty place', { place: '' }, false],
    ['blank place', { place: '   ' }, false],
    ['too long place', { place: 'a'.repeat(101) }, false],
  ])('%s', (_, change, expected) => {
    expect(canSign({ ...valid, ...change })).toBe(expected)
  })

  it('checks the place trimmed and NFC-normalized', () => {
    expect(validatePlace(` ${'a'.repeat(100)} `)).toBeNull()
    expect(validatePlace('a\u0301'.repeat(100))).toBeNull()
    expect(validatePlace('a'.repeat(101))).toBe('tooLong')
    expect(validatePlace(' ')).toBe('required')
  })

  it('builds the payload without the data URL prefix', () => {
    expect(toSignRequest('data:image/png;base64,AAA', true, '  Hue ')).toEqual({
      signatureImage: 'AAA',
      agreed: true,
      signPlace: 'Hue',
    })
  })
})
