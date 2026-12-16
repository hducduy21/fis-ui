import { changeRequestsApi } from '../../api/changeRequests'
import type { ChangeRequestDetail } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { usePdfBlob } from '../../hooks/usePdfBlob'
import { PdfViewer } from '../PdfViewer'
import { Card } from '../shared'

/** The generated appendix of a CR, viewable whatever its status (US-27). */
export function AppendixSection({ cr, t }: { cr: ChangeRequestDetail; t: TFn }) {
  const { pdf, reload } = usePdfBlob(cr.id, changeRequestsApi.appendix)

  return (
    <Card pad={20}>
      <h2 className="mt-0 mb-3 text-sm font-semibold text-(--app-ink)">{t('cr.appendix.title')}</h2>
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
    </Card>
  )
}
