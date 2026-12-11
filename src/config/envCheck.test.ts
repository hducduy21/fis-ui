import { describe, expect, it, vi } from 'vitest'
import { checkRequiredEnv, findMissingEnvVars, formatMissingEnvMessage } from './envCheck'

const valid = {
  VITE_API_BASE_URL: 'http://localhost:8080',
  VITE_GOOGLE_CLIENT_ID: 'abc.apps.googleusercontent.com',
}

describe('findMissingEnvVars', () => {
  it('returns nothing when all vars are set', () => {
    expect(findMissingEnvVars(valid)).toEqual([])
  })
  it('flags undefined, empty and whitespace-only values', () => {
    expect(findMissingEnvVars({})).toEqual(['VITE_API_BASE_URL', 'VITE_GOOGLE_CLIENT_ID'])
    expect(findMissingEnvVars({ VITE_API_BASE_URL: '', VITE_GOOGLE_CLIENT_ID: '  ' })).toEqual([
      'VITE_API_BASE_URL',
      'VITE_GOOGLE_CLIENT_ID',
    ])
  })
  it('flags unfilled template placeholders', () => {
    expect(
      findMissingEnvVars({ ...valid, VITE_GOOGLE_CLIENT_ID: '<your-google-client-id>' }),
    ).toEqual(['VITE_GOOGLE_CLIENT_ID'])
  })
  it('accepts non-placeholder dummy values (QA image)', () => {
    expect(findMissingEnvVars({ ...valid, VITE_GOOGLE_CLIENT_ID: 'qa-dummy' })).toEqual([])
  })
})

describe('checkRequiredEnv', () => {
  it('throws in build mode naming the missing var', () => {
    expect(() => checkRequiredEnv({ ...valid, VITE_API_BASE_URL: '' }, 'build')).toThrow(
      '[env-check] Missing or empty required env var(s): VITE_API_BASE_URL.',
    )
  })
  it('only warns in serve (dev) mode', () => {
    const warn = vi.fn()
    expect(checkRequiredEnv({}, 'serve', warn)).toEqual([
      'VITE_API_BASE_URL',
      'VITE_GOOGLE_CLIENT_ID',
    ])
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        formatMissingEnvMessage(['VITE_API_BASE_URL', 'VITE_GOOGLE_CLIENT_ID']),
      ),
    )
  })
  it('is silent when everything is set', () => {
    const warn = vi.fn()
    expect(checkRequiredEnv(valid, 'build', warn)).toEqual([])
    expect(warn).not.toHaveBeenCalled()
  })
})
