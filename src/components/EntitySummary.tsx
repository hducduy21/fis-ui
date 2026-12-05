import type { ProjectDetailResponse } from '../api/types'
import type { TFn } from '../data/i18n'
import { Card } from './shared'

type Props = {
  project: Pick<ProjectDetailResponse, 'entityName' | 'entityUserPosition'>
  t: TFn
}

/** Who the project is for and who represents them; missing values (older projects) show a dash. */
export function EntitySummary({ project, t }: Props) {
  const rows = [
    { label: t('newp_extra.entityNameLabel'), value: project.entityName },
    { label: t('newp_extra.entityPositionLabel'), value: project.entityUserPosition },
  ]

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
