import { Link, useParams } from 'react-router-dom'
import { projectsApi } from '../../api/projects'
import { useAuth } from '../../auth/AuthContext'
import { AccessDenied } from '../../components/AccessDenied'
import { ContractSummary } from '../../components/ContractSummary'
import { LoadError } from '../../components/LoadError'
import { ContractWorkspace } from '../../components/projectDetail/ContractWorkspace'
import { isAccessDenied } from '../../data/accessDenied'
import type { TFn } from '../../data/i18n'
import { formatMoney } from '../../data/money'
import { useAsync } from '../../hooks/useAsync'

type Props = { t: TFn; basePath?: '/app' | '/admin' }

/** The contract of a project on its own page. */
export function ScreenContractView({ t, basePath = '/app' }: Props) {
  const { id = '' } = useParams()
  return <ContractView key={id} projectId={id} t={t} basePath={basePath} />
}

function ContractView({ projectId, t, basePath }: Required<Props> & { projectId: string }) {
  const { session } = useAuth()
  const project = useAsync(() => projectsApi.get(projectId), [projectId])
  const p = project.data

  if (isAccessDenied(project.errorCause)) return <AccessDenied t={t} />

  // Only the owner signs, so the UI v2 two-step signing screen is the customer's.
  const isOwner = session?.role === 'CUSTOMER'
  if (isOwner) {
    const subtitle = [
      p?.contract?.number,
      p?.name && t('sign.subtitleProject', { name: p.name }),
      p?.price != null && t('sign.subtitleValue', { value: formatMoney(p.price, p.currency) }),
    ]
      .filter(Boolean)
      .join(', ')
    return (
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-8 pt-8 pb-14 max-[820px]:px-4 max-[820px]:pt-5">
        <div>
          <Link
            to={`${basePath}/projects/${projectId}`}
            className="mb-2 inline-block text-v2-sm font-semibold text-v2-blue no-underline hover:underline"
          >
            {t('contractView.back')}
          </Link>
          <h1 className="m-0 text-[32px] leading-[1.12] font-bold tracking-[-0.03em] text-balance text-v2-ink max-[820px]:text-[26px]">
            {t('sign.title')}
          </h1>
          {subtitle && <p className="m-0 mt-1.5 text-v2-ink2">{subtitle}</p>}
        </div>
        {!p && project.error && (
          <LoadError t={t} message={t('contractView.projectError')} onRetry={project.refetch} />
        )}
        <ContractWorkspace
          projectId={projectId}
          project={p}
          isOwner
          t={t}
          layout="sign"
          onChanged={project.refetch}
        />
      </div>
    )
  }

  return (
    <div className="rsp-page">
      <Link
        to={`${basePath}/projects/${projectId}`}
        className="mb-4 inline-block text-[13px] font-semibold text-(--blue-600) no-underline"
      >
        {t('contractView.back')}
      </Link>
      <h1 className="m-0 mb-3 text-2xl font-bold text-(--app-ink)">{t('contractView.title')}</h1>
      <ContractSummary contract={p?.contract} t={t} className="mb-4" />
      {!p && project.error && (
        <LoadError t={t} message={t('contractView.projectError')} onRetry={project.refetch} />
      )}
      {/* Only the owner or an ADMIN can load the project, so a customer here is the owner. */}
      <ContractWorkspace
        projectId={projectId}
        project={p}
        isOwner={false}
        t={t}
        onChanged={project.refetch}
      />
    </div>
  )
}
