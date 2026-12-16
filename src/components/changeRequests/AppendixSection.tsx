import type { ReactNode } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import type { ChangeRequestDetail } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { usePdfBlob } from '../../hooks/usePdfBlob'
import { PdfViewer } from '../PdfViewer'
import { Card } from '../shared'

type Props = {
  cr: ChangeRequestDetail
  t: TFn
  /** Panel beside the PDF; `viewable` is true once the PDF is on screen. */
  aside?: (viewable: boolean) => ReactNode
}

/** The generated appendix of a CR, viewable whatever its status (US-27). */
export function AppendixSection({ cr, t, aside }: Props) {
  const { pdf, reload } = usePdfBlob(cr.id, changeRequestsApi.appendix)

  return (
    <Card pad={20}>
      <h2 className="mt-0 mb-3 text-sm font-semibold text-(--app-ink)">{t('cr.appendix.title')}</h2>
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
            fileName={`${cr.projectCode}-${cr.code}-appendix.pdf`}
          />
        </section>
        {aside?.(pdf.status === 'ready')}
      </div>
    </Card>
  )
}
