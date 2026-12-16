import type { ReactNode } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import type { ChangeRequestDetail } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { usePdfBlob } from '../../hooks/usePdfBlob'
import { DownloadPdfButton } from '../DownloadPdfButton'
import { PdfViewer } from '../PdfViewer'
import { Card } from '../shared'

const DOWNLOAD_CODES = ['APPENDIX_NOT_FOUND', 'CHANGE_REQUEST_NOT_FOUND', 'FORBIDDEN_ACCESS']

type Props = {
  cr: ChangeRequestDetail
  t: TFn
  /** Panel beside the PDF; `viewable` is true once the PDF is on screen. */
  aside?: (viewable: boolean) => ReactNode
}

/** The generated appendix of a CR, viewable whatever its status (US-27). */
export function AppendixSection({ cr, t, aside }: Props) {
  const { pdf, reload } = usePdfBlob(cr.id, changeRequestsApi.appendix)
  const fileName = `${cr.projectCode}-${cr.code}-appendix.pdf`

  return (
    <Card pad={20}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <h2 className="m-0 text-sm font-semibold text-(--app-ink)">{t('cr.appendix.title')}</h2>
        <DownloadPdfButton
          load={() => changeRequestsApi.downloadAppendix(cr.id)}
          fallbackName={fileName}
          label={t('cr.appendix.download')}
          loadingLabel={t('cr.appendix.downloading')}
          errorText={(code) =>
            t(
              `cr.appendix.downloadErrors.${code && DOWNLOAD_CODES.includes(code) ? code : 'generic'}`,
            )
          }
        />
      </div>
      <div
        className={`grid items-start gap-[18px] ${aside ? 'lg:grid-cols-[minmax(0,1fr)_340px]' : ''}`}
      >
        <section aria-label={t('cr.appendix.title')} className="min-w-0">
          <PdfViewer
            pdf={pdf}
            onRetry={reload}
            t={t}
            title={t('cr.appendix.title')}
            notFound={t('cr.appendix.notFound')}
            error={t('cr.appendix.error')}
            fileName={fileName}
          />
        </section>
        {aside?.(pdf.status === 'ready')}
      </div>
    </Card>
  )
}
