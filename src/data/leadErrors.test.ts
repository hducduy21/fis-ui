import { describe, expect, it } from 'vitest'
import { makeT } from './i18n'
import { leadErrorMessage } from './leadErrors'

const axiosErr = (code: string, message = 'English backend text') => ({
  isAxiosError: true,
  response: { status: 400, data: { success: false, message, code } },
})

describe('leadErrorMessage (BUG-065)', () => {
  const codes = ['INVALID_LEAD', 'USER_NOT_FOUND', 'PROJECT_NOT_FOUND', 'VALIDATION_ERROR', 'MALFORMED_REQUEST_BODY', 'INVALID_REQUEST_PARAMETER']

  it.each(codes)('maps %s to a distinct vi and en string', (code) => {
    const vi = makeT('vi')
    const en = makeT('en')
    expect(leadErrorMessage(axiosErr(code), vi)).toBe(vi(`leadErrors.code.${code}`))
    expect(leadErrorMessage(axiosErr(code), en)).toBe(en(`leadErrors.code.${code}`))
    expect(vi(`leadErrors.code.${code}`)).not.toBe(en(`leadErrors.code.${code}`))
    expect(vi(`leadErrors.code.${code}`)).not.toContain('leadErrors')
  })

  it('localizes INVALID_LEAD in Vietnamese', () => {
    expect(leadErrorMessage(axiosErr('INVALID_LEAD', 'The project lead must be an admin'), makeT('vi'))).toBe(
      'Trưởng dự án phải là quản trị viên.',
    )
  })

  it('uses the generic message for unknown codes, missing codes and non-axios errors', () => {
    const vi = makeT('vi')
    expect(leadErrorMessage(axiosErr('INTERNAL_ERROR'), vi)).toBe(vi('leadErrors.generic'))
    expect(leadErrorMessage({ isAxiosError: true, response: { status: 500, data: {} } }, vi)).toBe(vi('leadErrors.generic'))
    expect(leadErrorMessage(new Error('network'), vi)).toBe(vi('leadErrors.generic'))
  })
})
