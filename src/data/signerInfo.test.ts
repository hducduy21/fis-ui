import { describe, expect, it } from 'vitest'
import type { ContractSignerIdType, UserProfileResponse } from '../api/types'
import { isSignerInfoReady, prefillSigner, validateSigner, type SignerForm } from './signerInfo'

const valid: SignerForm = {
  name: 'Nguyen Van A',
  idType: 'CCCD',
  idNumber: '001203004567',
  phone: '+84 912 345 678',
  email: 'a@example.com',
  address: '1 Le Loi',
}
const account = {
  fullName: 'Account Name',
  phone: '0912345678',
  email: 'login@example.com',
} as UserProfileResponse

describe('prefillSigner', () => {
  it('uses the account name, phone and email without saved signer info', () => {
    expect(prefillSigner(account)).toEqual({
      name: 'Account Name',
      idType: 'CCCD',
      idNumber: '',
      phone: '0912345678',
      email: 'login@example.com',
      address: '',
    })
  })

  it('uses all saved signer fields', () => {
    expect(prefillSigner({ ...account, signerInfo: valid })).toEqual(valid)
  })
})

describe('validateSigner', () => {
  it.each<[ContractSignerIdType, string, string | undefined]>([
    ['CCCD', '001203004567', undefined],
    ['CCCD', '12345678901', 'cccd'],
    ['CCCD', '00120300456A', 'cccd'],
    ['PASSPORT', 'B1234567', undefined],
    ['PASSPORT', 'B1234', 'passport'],
    ['PASSPORT', 'B123456789', 'passport'],
    ['PASSPORT', 'B12-4567', 'passport'],
    ['OTHER', 'x'.repeat(50), undefined],
    ['OTHER', 'x'.repeat(51), 'tooLong'],
    ['OTHER', '   ', 'required'],
  ])('%s %s', (idType, idNumber, error) => {
    expect(validateSigner({ ...valid, idType, idNumber }).idNumber).toBe(error)
  })

  it('checks phone, email and blank values', () => {
    expect(validateSigner(valid)).toEqual({})
    expect(
      validateSigner({ ...valid, name: ' ', phone: 'abc', email: 'nope', address: '' }),
    ).toEqual({ name: 'required', phone: 'phone', email: 'email', address: 'required' })
  })
})

describe('isSignerInfoReady', () => {
  const contract = {
    number: 'FP-2026-0001',
    type: 'FIXED_PRICE' as const,
    signerInfoSubmittedAt: '2026-01-01T00:00:00Z',
    signer: valid,
  }

  it('needs a submission and an unchanged form', () => {
    expect(isSignerInfoReady(contract, valid)).toBe(true)
    expect(isSignerInfoReady(contract, { ...valid, name: ` ${valid.name} ` })).toBe(true)
    expect(isSignerInfoReady(contract, { ...valid, address: 'Elsewhere' })).toBe(false)
    expect(isSignerInfoReady({ ...contract, signerInfoSubmittedAt: null }, valid)).toBe(false)
    expect(isSignerInfoReady(null, valid)).toBe(false)
  })
})

describe('signer email', () => {
  const form = { name: 'A', idType: 'CCCD' as const, idNumber: '001203004567', phone: '0912345678', address: '1 Le Loi' }

  it('rejects a@b and accepts a@b.co', () => {
    expect(validateSigner({ ...form, email: 'a@b' }).email).toBe('email')
    expect(validateSigner({ ...form, email: 'a@b.co' }).email).toBeUndefined()
  })
})
