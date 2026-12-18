import { describe, expect, it } from 'vitest'
import { makeT } from './i18n'
import { progressErrorText } from './progressUpload'

describe('progressErrorText (BUG-092)', () => {
  for (const lang of ['vi', 'en'] as const) {
    const t = makeT(lang)
    it(`localizes backend texts (${lang})`, () => {
      expect(progressErrorText('The file is not valid JSON (line 1, column 20)', t)).toBe(
        t('progressUpload.msg.notJsonAt', { line: '1', column: '20' }),
      )
      expect(progressErrorText('must be 1', t)).toBe(t('progressUpload.msg.mustBe', { value: '1' }))
      expect(progressErrorText('is required', t)).toBe(t('progressUpload.msg.required'))
      expect(progressErrorText('must be one of BLOCKED, DONE, IN_PROGRESS, TODO', t)).toBe(
        t('progressUpload.msg.oneOf', { values: 'BLOCKED, DONE, IN_PROGRESS, TODO' }),
      )
      expect(progressErrorText('something new', t)).toBe(t('progressUpload.msg.other'))
    })
  }
})
