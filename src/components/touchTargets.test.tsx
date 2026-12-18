import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { makeT } from '../data/i18n'
import { DownloadPdfButton } from './DownloadPdfButton'
import { PdfViewer } from './PdfViewer'
import { SignaturePad } from './SignaturePad'

afterEach(cleanup)
const t = makeT('en')

// jsdom has no layout, so the 44 px minimum (BUG-121) is asserted on the class.
describe('touch targets (BUG-121)', () => {
  it('download button is at least 44 px high', () => {
    render(
      <DownloadPdfButton
        load={() => Promise.reject(new Error('x'))}
        fallbackName="a.pdf"
        label="Get"
        loadingLabel="..."
        errorText={() => 'e'}
      />,
    )
    expect(screen.getByRole('button', { name: 'Get' }).className).toContain('min-h-11')
  })

  it('mobile PDF download link is at least 44 px high', () => {
    render(<PdfViewer
        pdf={{ status: 'ready', url: 'blob:x' } as never}
        onRetry={() => {}}
        fileName="a.pdf"
        title="doc"
        notFound="nf"
        error="err"
        t={t}
      />)
    expect(screen.getByText(t('contractView.download')).className).toContain('min-h-11')
  })

  it('clear-signature button is at least 44 px high', () => {
    render(<SignaturePad t={t} disabled={false} empty={false} onChange={() => {}} />)
    expect(screen.getByRole('button', { name: t('contractView.sign.clear') }).className).toContain('min-h-11')
  })
})
