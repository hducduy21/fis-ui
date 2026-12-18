import { progressApi } from '../../api/progress'
import { useAsync } from '../../hooks/useAsync'
import type { TFn } from '../../data/i18n'
import { parseServerDate } from '../../data/serverDate'
import { formatUiDate } from '../../data/utils'
import { LoadError } from '../LoadError'
import { Card } from '../shared'
import { ProgressView } from './progress/ProgressView'

/** Customer side of the Progress tab. The admin side is `AdminProgressUpload`. */
export function ProgressPanel({ projectId, t }: { projectId: string; t: TFn }) {
  const { data, loading, error, refetch } = useAsync(
    // `useAsync` reads `data: null` as a failure; "nothing published" is not one.
    () => progressApi.get(projectId).then((r) => ({ ...r, data: { progress: r.data ?? null } })),
    [projectId],
  )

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
