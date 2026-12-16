import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import { changeRequestsApi } from '../../api/changeRequests'
import { AccessDenied } from '../../components/AccessDenied'
import { ChangeRequestAttachments } from '../../components/changeRequests/ChangeRequestAttachments'
import { ChangeRequestStatusBadge } from '../../components/changeRequests/ChangeRequestStatusBadge'
import { LoadError } from '../../components/LoadError'
import { Card } from '../../components/shared'
import { isAccessDenied } from '../../data/accessDenied'
import type { TFn } from '../../data/i18n'
import { formatMoney } from '../../data/money'
import { parseServerDate } from '../../data/serverDate'
import { formatUiDate } from '../../data/utils'
import { useAsync } from '../../hooks/useAsync'

/** The only cancel reason the server writes; shown translated. */
const WITHDRAWN = 'Withdrawn by customer'

export function ScreenChangeRequestDetail({ t, area }: { t: TFn; area: 'app' | 'admin' }) {
  const { projectId = '', crId = '' } = useParams()
  const { data, loading, errorCause, refetch } = useAsync(() => changeRequestsApi.get(crId), [crId])
  // `useAsync` keeps the previous result while loading: never show another CR's data.
  const cr = data?.id === crId ? data : null
  const project = `/${area}/projects/${projectId}`
  const back = (
    <Link to={project} className="text-[13px] font-semibold text-(--blue-600) no-underline">
      {t('cr.detail.back')}
    </Link>
  )
  const notFound = (
    <div className="rsp-page">
      {back}
      <h1 className="mt-4 text-xl font-bold text-(--app-ink)">{t('cr.detail.notFound')}</h1>
    </div>
  )

  if (loading && !cr) {
    return (
      <div role="status" className="p-20 text-center text-(--app-ink3)">
        {t('common.loading')}
      </div>
    )
  }
  if (axios.isAxiosError(errorCause) && errorCause.response?.status === 404) return notFound
  if (isAccessDenied(errorCause)) return <AccessDenied t={t} />
  if (errorCause || !cr) {
    return (
      <div className="rsp-page">
        {back}
        <LoadError t={t} message={t('cr.detail.loadError')} onRetry={refetch} />
      </div>
    )
  }
  if (cr.projectId !== projectId) return notFound

  const date = (iso: string) => formatUiDate(parseServerDate(iso), t)
  const actionsAllowed = cr.status === 'ACTIVE' && !cr.projectCancelled

  return (
    <div className="rsp-page">
      {back}
      <header className="mt-3 mb-5">
        <div className="mb-1.5 flex flex-wrap items-center gap-2.5 text-[12px] text-(--app-ink2)">
          <span className="font-mono text-(--app-ink3)">{cr.code}</span>
          <ChangeRequestStatusBadge cr={cr} t={t} />
          <span>{t('cr.detail.created', { date: date(cr.createdAt) })}</span>
        </div>
        <h1 className="fis-display m-0 text-[26px] font-bold wrap-anywhere text-(--app-ink)">
          {cr.title}
        </h1>
        <p className="mt-1 mb-0 text-[13px] wrap-anywhere text-(--app-ink2)">
          {[cr.projectCode, cr.projectName].filter(Boolean).join(' · ')}
        </p>
      </header>

      {cr.projectCancelled && (
        <div
          role="note"
          className="mb-4 rounded-lg border border-(--accent-amber) bg-(--app-surface) px-3.5 py-2.5 text-[13px] text-(--app-ink)"
        >
          {t('cr.detail.frozen')}
        </div>
      )}
      {cr.status === 'REJECTED' && (
        <ClosedNote
          title={t('cr.detail.rejectionReason')}
          reason={cr.rejectionReason}
          date={cr.rejectedAt ? date(cr.rejectedAt) : null}
        />
      )}
      {cr.status === 'CANCELLED' && (
        <ClosedNote
          title={t('cr.detail.cancelReason')}
          reason={cr.cancelReason === WITHDRAWN ? t('cr.detail.withdrawn') : cr.cancelReason}
          date={cr.cancelledAt ? date(cr.cancelledAt) : null}
        />
      )}

      <div className="flex flex-col gap-4">
        {/* Action panels of US-25..30 go here; `refetch` reloads the CR after an action. */}
        {actionsAllowed && (
          <div data-testid="cr-actions" className="flex flex-col gap-4 empty:hidden" />
        )}

        <Card pad={20}>
          <h2 className="mt-0 mb-2 text-sm font-semibold text-(--app-ink)">
            {t('cr.form.description')}
          </h2>
          <p className="m-0 text-[14px] leading-relaxed wrap-anywhere whitespace-pre-wrap text-(--app-ink)">
            {cr.description}
          </p>
        </Card>

        <Card pad={20}>
          <h2 className="mt-0 mb-3 text-sm font-semibold text-(--app-ink)">
            {t('cr.detail.cost')}
          </h2>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13.5px] tabular-nums">
            <dt className="text-(--app-ink2)">{t('cr.detail.price')}</dt>
            <dd className="m-0 text-right font-semibold text-(--app-ink)">
              {cr.price == null ? t('cr.notPriced') : formatMoney(cr.price, cr.currency)}
            </dd>
            <dt className="text-(--app-ink2)">{t('cr.deposit')}</dt>
            <dd className="m-0 text-right text-(--app-ink)">
              {formatMoney(cr.deposit, cr.currency)}
            </dd>
          </dl>
        </Card>

        <ChangeRequestAttachments key={cr.id} crId={cr.id} attachments={cr.attachments} t={t} />
      </div>
    </div>
  )
}

function ClosedNote({
  title,
  reason,
  date,
}: {
  title: string
  reason?: string | null
  date: string | null
}) {
  return (
    <div className="mb-4 rounded-lg border border-(--app-border) bg-(--app-surface) px-3.5 py-2.5 text-[13px]">
      <div className="font-semibold text-(--app-ink)">
        {title}
        {date ? ` · ${date}` : ''}
      </div>
      <div className="mt-1 wrap-anywhere whitespace-pre-wrap text-(--app-ink2)">
        {reason || '—'}
      </div>
    </div>
  )
}
