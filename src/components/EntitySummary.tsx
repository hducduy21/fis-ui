import type { ProjectDetailResponse } from '../api/types'
import type { TFn } from '../data/i18n'
import { Card } from './shared'
import { Card as V2Card } from './ui'

type Props = {
  project: Pick<ProjectDetailResponse, 'entityName' | 'entityUserPosition' | 'entityType'>
  t: TFn
  /** UI v2 look (customer screen). */
  v2?: boolean
}

/** Who the project is for and who represents them; missing values (older projects) show a dash. */
export function EntitySummary({ project, t, v2 }: Props) {
  const rows = [
    { label: t('newp_extra.entityNameLabel'), value: project.entityName },
    ...(project.entityType === 'individual'
      ? []
      : [{ label: t('newp_extra.entityPositionLabel'), value: project.entityUserPosition }]),
  ]

  if (v2) {
    return (
      <V2Card padded>
        <h3 className="m-0 mb-3.5 text-base font-bold tracking-tight text-v2-ink">
          {t('detail.entity')}
        </h3>
        <dl className="m-0 flex flex-col">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4 py-1.5 text-v2-sm">
              <dt className="text-v2-ink3">{row.label}</dt>
              <dd className="m-0 min-w-0 text-right break-words text-v2-ink">{row.value || '—'}</dd>
            </div>
          ))}
        </dl>
      </V2Card>
    )
  }

  return (
    <Card pad={20}>
      <h3 className="m-0 mb-3.5 text-sm font-semibold text-(--app-ink)">{t('detail.entity')}</h3>
      <dl className="m-0 flex flex-col gap-2">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 text-[13px]">
            <dt className="text-(--app-ink2)">{row.label}</dt>
            <dd className="m-0 min-w-0 text-right font-medium break-words text-(--app-ink)">
              {row.value || '—'}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
