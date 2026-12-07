import { describe, it, expect, beforeEach } from 'vitest'
import { safeAppPath, fromLocationState, savePostLoginPath, takePostLoginPath, zoneHome } from './postLogin'

describe('postLogin', () => {
  beforeEach(() => sessionStorage.clear())

  it('accepts same-app paths with query', () => {
    expect(safeAppPath('/app/payos/success?orderCode=1&status=PAID')).toBe('/app/payos/success?orderCode=1&status=PAID')
    expect(safeAppPath('/admin/projects/3')).toBe('/admin/projects/3')
  })

  it.each(['https://evil.com', '//evil.com', '/\\evil.com', 'app/x', '/login', '/appx', '/app/\nx', 42, null])(
    'rejects %s',
    (v) => expect(safeAppPath(v)).toBeNull(),
  )

  it('builds path from location state incl. query', () => {
    expect(fromLocationState({ from: { pathname: '/app/payos/cancel', search: '?orderCode=9' } })).toBe('/app/payos/cancel?orderCode=9')
    expect(fromLocationState({ from: { pathname: 'https://evil.com', search: '' } })).toBeNull()
    expect(fromLocationState({ from: 'https://evil.com' })).toBeNull()
    expect(fromLocationState(null)).toBeNull()
  })

  it('stores and consumes the path once, rejecting tampered values', () => {
    savePostLoginPath('/app/payos/success?orderCode=1')
    expect(takePostLoginPath()).toBe('/app/payos/success?orderCode=1')
    expect(takePostLoginPath()).toBeNull()
    sessionStorage.setItem('fis_post_login', 'https://evil.com')
    expect(takePostLoginPath()).toBeNull()
  })

  it('zoneHome depends on role (UX only)', () => {
    expect(zoneHome('ADMIN')).toBe('/admin')
    expect(zoneHome('CUSTOMER')).toBe('/app')
  })
})
