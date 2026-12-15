import { describe, expect, it } from 'vitest'
import { makeT } from './i18n'
import { codeFromErrorBody, downloadErrorText, filenameFromDisposition } from './contractDownload'

describe('filenameFromDisposition', () => {
  it('reads the quoted filename', () => {
    expect(filenameFromDisposition('attachment; filename="HD-001.pdf"', 'x.pdf')).toBe('HD-001.pdf')
  })
  it('prefers filename*', () => {
    expect(
      filenameFromDisposition(`attachment; filename="a.pdf"; filename*=UTF-8''h%E1%BB%A3p.pdf`, 'x.pdf'),
    ).toBe('hợp.pdf')
  })
  it('falls back without a header or name, and strips paths', () => {
    expect(filenameFromDisposition(null, 'x.pdf')).toBe('x.pdf')
    expect(filenameFromDisposition('attachment', 'x.pdf')).toBe('x.pdf')
    expect(filenameFromDisposition('attachment; filename="../../a.pdf"', 'x.pdf')).toBe('a.pdf')
  })
})

describe('error mapping', () => {
  const t = makeT('en')
  it('reads the code from a blob body', async () => {
    const blob = new Blob([JSON.stringify({ code: 'CONTRACT_NOT_FOUND', message: 'raw' })])
    expect(await codeFromErrorBody(blob)).toBe('CONTRACT_NOT_FOUND')
    expect(await codeFromErrorBody(new Blob(['nope']))).toBeUndefined()
  })
  it('never shows raw text', () => {
    expect(downloadErrorText('CONTRACT_NOT_FOUND', t)).toBe(t('contractView.downloadFile.errors.CONTRACT_NOT_FOUND'))
    expect(downloadErrorText('SOMETHING', t)).toBe(t('contractView.downloadFile.errors.generic'))
  })
})
