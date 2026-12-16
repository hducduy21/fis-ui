import { describe, expect, it } from 'vitest'
import { makeT } from './i18n'
import { avatarUploadErrorMessage, referenceUploadErrorMessage } from './uploadErrors'

const axiosErr = (code: string, message = 'Only PNG and JPG images are allowed') => ({
  isAxiosError: true,
  response: { status: 400, data: { code, message } },
})

describe('upload error messages (BUG-076/077)', () => {
  for (const lang of ['vi', 'en'] as const) {
    const t = makeT(lang)
    it(`maps avatar codes to localized text (${lang})`, () => {
      for (const code of ['INVALID_AVATAR_FILE_TYPE', 'AVATAR_TOO_LARGE', 'NO_FILES_PROVIDED', 'FILE_UPLOAD_FAILED']) {
        const msg = avatarUploadErrorMessage(axiosErr(code), t)
        expect(msg).toBe(t(`uploadErrors.avatar.${code}`))
        expect(msg).not.toContain('Only PNG and JPG images are allowed')
      }
    })
    it(`maps reference codes and falls back to generic (${lang})`, () => {
      expect(referenceUploadErrorMessage(axiosErr('INVALID_FILE_TYPE'), t)).toBe(t('uploadErrors.reference.INVALID_FILE_TYPE'))
      expect(referenceUploadErrorMessage(axiosErr('SOMETHING_ELSE'), t)).toBe(t('uploadErrors.reference.generic'))
      expect(referenceUploadErrorMessage(new Error('x'), t)).toBe(t('uploadErrors.reference.generic'))
    })
  }
  it('vi text differs from en', () => {
    expect(avatarUploadErrorMessage(axiosErr('INVALID_AVATAR_FILE_TYPE'), makeT('vi'))).toContain('Vui lòng')
  })
})
