import { beforeEach, describe, expect, it } from 'vitest'
import { saveGoogleConsent, takeGoogleConsent } from './googleConsent'

beforeEach(() => sessionStorage.clear())

describe('googleConsent', () => {
  it('stores the choice, returns it once and clears it', () => {
    saveGoogleConsent(true)
    expect(sessionStorage.getItem('orivo.googleConsent')).toBe('1')
    expect(takeGoogleConsent()).toBe(true)
    expect(sessionStorage.getItem('orivo.googleConsent')).toBeNull()
    expect(takeGoogleConsent()).toBe(false)
  })

  it('unchecked is stored as not accepted', () => {
    saveGoogleConsent(false)
    expect(takeGoogleConsent()).toBe(false)
  })
})
