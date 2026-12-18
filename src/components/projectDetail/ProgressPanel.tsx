import { progressApi } from '../../api/progress'
import { useAsync } from '../../hooks/useAsync'
import type { TFn } from '../../data/i18n'
import { parseServerDate } from '../../data/serverDate'
import { formatUiDate } from '../../data/utils'
import { LoadError } from '../LoadError'
import { Card } from '../shared'
import { EmptyState } from '../ui'
import { ProgressView } from './progress/ProgressView'

/** Customer side of the Progress tab. The admin side is `AdminProgressUpload`. */
export function ProgressPanel({
  projectId,
  t,
  v2,
}: {
  projectId: string
  t: TFn
  /** UI v2 look (customer screen). */
  v2?: boolean
}) {
  const { data, loading, error, refetch } = useAsync(
    // `useAsync` reads `data: null` as a failure; "nothing published" is not one.
    () => progressApi.get(projectId).then((r) => ({ ...r, data: { progress: r.data ?? null } })),
    [projectId],
  )

  if (v2) {
    if (error)
      return (
        <div className="v2-card">
          <LoadError t={t} message={t('progressView.loadError')} onRetry={refetch} />
        </div>
      )
    if (loading || !data)
      return (
        <div role="status" className="v2-card v2-card-pad text-center text-v2-sm text-v2-ink3">
          {t('common.loading')}
        </div>
      )
    if (!data.progress) return <EmptyState title={t('projectTabs.progressEmpty')} />
    return (
      <div className="flex min-w-0 flex-col gap-5">
        <p className="m-0 text-v2-sm text-v2-ink3">
          {t('projectDetail.progress.lastUpdated', {
            date: formatUiDate(parseServerDate(data.progress.uploadedAt), t),
          })}
        </p>
        <ProgressView v2 progress={data.progress} base={`/app/projects/${projectId}`} t={t} />
      </div>
    )
  }

  if (error) {
    return (
      <Card pad={24}>
        <LoadError t={t} message={t('progressView.loadError')} onRetry={refetch} />
      </Card>
    )
  }
  if (loading || !data) {
    return (
      <Card pad={24}>
        <div role="status" className="text-center text-[13px] text-(--app-ink3)">
          {t('common.loading')}
        </div>
      </Card>
    )
  }
  if (!data.progress) {
    return (
      <Card pad={24}>
        <p className="m-0 text-center text-[13px] text-(--app-ink3)">
          {t('projectTabs.progressEmpty')}
        </p>
      </Card>
    )
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="m-0 text-[13px] text-(--app-ink2)">
        {t('progressView.updated', {
          date: formatUiDate(parseServerDate(data.progress.uploadedAt), t),
        })}
      </p>
      <ProgressView progress={data.progress} base={`/app/projects/${projectId}`} t={t} />
    </div>
  )
}
