import { Link } from 'react-router-dom'
import { changeRequestsApi } from '../../api/changeRequests'
import type { ProjectStep, ProjectStatus } from '../../api/types'
import { canCreateChangeRequest } from '../../data/changeRequest'
import type { TFn } from '../../data/i18n'
import { formatMoney } from '../../data/money'
import { parseServerDate } from '../../data/serverDate'
import { formatUiDate } from '../../data/utils'
import { useAsync } from '../../hooks/useAsync'
import { LoadError } from '../LoadError'
import { Card } from '../shared'
import { ChangeRequestStatusBadge } from './ChangeRequestStatusBadge'

interface Props {
  project: { id: string; step: ProjectStep; status: ProjectStatus }
  /** `admin` is read-only. */
  area: 'app' | 'admin'
  t: TFn
}

/** The project's Change Requests (US-24), newest first as the server orders them. */
export function ChangeRequestSection({ project, area, t }: Props) {
  const { data, loading, error, refetch } = useAsync(
    () => changeRequestsApi.list(project.id),
    [project.id],
  )
  const base = `/${area}/projects/${project.id}/change-requests`

  return (
    <Card pad={0}>
      <section aria-labelledby="cr-section-title">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--app-border) px-5 py-4">
          <h3 id="cr-section-title" className="m-0 text-sm font-semibold text-(--app-ink)">
            {t('cr.title')}
          </h3>
          {area === 'app' && canCreateChangeRequest(project) && (
            <Link
              to={`${base}/new`}
              className="rounded-lg bg-(--blue-600) px-3 py-1.5 text-[13px] font-semibold text-white no-underline"
            >
              {t('cr.new')}
            </Link>
          )}
        </div>
        {area === 'app' && !canCreateChangeRequest(project) && (
          <p className="m-0 border-b border-(--app-border) px-5 py-3 text-[13px] text-(--app-ink2)">
            {t('cr.createUnavailable')}
          </p>
        )}
        {loading ? (
          <div role="status" className="p-5 text-center text-[13px] text-(--app-ink3)">
            {t('common.loading')}
          </div>
        ) : error || !data ? (
          <LoadError t={t} message={t('cr.loadError')} onRetry={refetch} />
        ) : data.length === 0 ? (
          <div className="p-5 text-center text-[13px] text-(--app-ink3)">{t('cr.empty')}</div>
        ) : (
          <ul className="m-0 list-none p-0">
            {data.map((cr) => (
              <li key={cr.id} className="border-t border-(--app-border) first:border-t-0">
                <Link
                  to={`${base}/${cr.id}`}
                  className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 py-3.5 no-underline hover:bg-(--app-bg)"
                >
                  <span className="min-w-0 flex-1 basis-60">
                    <span className="block text-[13.5px] font-semibold wrap-anywhere text-(--app-ink)">
                      <span className="mr-2 font-mono text-[11.5px] text-(--app-ink3)">
                        {cr.code}
                      </span>
                      {cr.title}
                    </span>
                    <span className="mt-1 block">
                      <ChangeRequestStatusBadge cr={cr} t={t} />
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-0.5 text-right text-[12.5px] text-(--app-ink2) tabular-nums">
                    {cr.price == null ? (
                      <span>{t('cr.notPriced')}</span>
                    ) : (
                      <>
                        <span className="font-semibold text-(--app-ink)">
                          {formatMoney(cr.price, cr.currency)}
                        </span>
                        <span>
                          {t('cr.deposit')}: {formatMoney(cr.deposit, cr.currency)}
                        </span>
                      </>
                    )}
                    <span>{formatUiDate(parseServerDate(cr.createdAt), t)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Card>
  )
}
