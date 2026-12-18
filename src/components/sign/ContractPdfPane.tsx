import type { TFn } from '../../data/i18n'
import type { PdfState } from '../../hooks/usePdfBlob'
import { LoadError } from '../LoadError'
import { linkButton } from './styles'

type Props = {
  pdf: PdfState
  onRetry: () => void
  t: TFn
  title: string
  notFound: string
  error: string
  fileName: string
}

/** UI v2 PDF pane of the signing screen: "Download" and "Open in a new tab" above the frame. */
export function ContractPdfPane({ pdf, onRetry, t, title, notFound, error, fileName }: Props) {
  if (pdf.status === 'loading')
    return (
      <div role="status" className="p-10 text-center text-v2-base text-v2-ink2">
        {t('common.loading')}
      </div>
    )
  if (pdf.status === 'notFound')
    return (
      <div role="status" className="p-10 text-center text-v2-base text-v2-ink2">
        {notFound}
      </div>
    )
  if (pdf.status === 'error') return <LoadError t={t} message={error} onRetry={onRetry} />
  return (
    <div className="flex flex-col gap-2 rounded-v2-lg bg-v2-fill p-4 pt-2">
      <div className="flex flex-wrap justify-end gap-x-5 gap-y-1">
        <a
          href={pdf.url}
          download={fileName}
          className={`${linkButton} min-h-11 no-underline hover:underline`}
        >
          {t('sign.download')}
        </a>
        <a
          href={pdf.url}
          target="_blank"
          rel="noreferrer"
          className={`${linkButton} min-h-11 no-underline hover:underline`}
        >
          {t('sign.openTab')}
        </a>
      </div>
      {/* BUG-031: phone browsers cannot show a PDF usably in a frame, so below `sm` it opens in the native viewer. */}
      <p className="m-0 text-v2-base text-v2-ink2 sm:hidden">{t('contractView.mobileHint')}</p>
      <iframe
        src={pdf.url}
        title={title}
        className="box-border hidden h-[75vh] w-full rounded-v2-md border border-v2-line bg-white sm:block"
      />
    </div>
  )
}
