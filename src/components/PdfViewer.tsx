import type { TFn } from '../data/i18n'
import type { PdfState } from '../hooks/usePdfBlob'
import { LoadError } from './LoadError'

type Props = {
  pdf: PdfState
  onRetry: () => void
  t: TFn
  /** Accessible name of the frame. */
  title: string
  notFound: string
  error: string
  /** Name of the file saved on phones. */
  fileName: string
}

/** A fetched PDF (contract or CR appendix) with its loading, missing and failed states. */
export function PdfViewer({ pdf, onRetry, t, title, notFound, error, fileName }: Props) {
  if (pdf.status === 'loading')
    return (
      <div role="status" className="p-10 text-center text-sm text-(--app-ink2)">
        {t('common.loading')}
      </div>
    )
  if (pdf.status === 'notFound')
    return (
      <div role="status" className="p-10 text-center text-sm text-(--app-ink2)">
        {notFound}
      </div>
    )
  if (pdf.status === 'error') return <LoadError t={t} message={error} onRetry={onRetry} />
  return (
    <>
      {/* BUG-031: phone browsers cannot show a PDF usably in a frame, so below `sm` it opens in the native viewer. */}
      <p className="mt-0 mb-3 text-sm text-(--app-ink2) sm:hidden">
        {t('contractView.mobileHint')}
      </p>
      <a
        href={pdf.url}
        target="_blank"
        rel="noreferrer"
        className="mb-2 block rounded-xl bg-(--blue-600) px-4 py-3 text-center text-sm font-semibold text-white no-underline sm:inline-block sm:bg-transparent sm:p-0 sm:text-[13px] sm:text-(--blue-600)"
      >
        {t('contractView.openNewTab')}
      </a>
      <a
        href={pdf.url}
        download={fileName}
        className="mb-2 flex min-h-11 items-center justify-center text-center text-sm font-semibold text-(--blue-600) sm:hidden"
      >
        {t('contractView.download')}
      </a>
      <iframe
        src={pdf.url}
        title={title}
        className="box-border hidden h-[75vh] w-full sm:block rounded-xl border border-(--app-border) bg-(--app-surface)"
      />
    </>
  )
}
