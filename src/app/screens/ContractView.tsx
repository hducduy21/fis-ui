import { Link, useParams } from 'react-router-dom'
import { projectsApi } from '../../api/projects'
import { useAuth } from '../../auth/AuthContext'
import { AccessDenied } from '../../components/AccessDenied'
import { ContractSummary } from '../../components/ContractSummary'
import { LoadError } from '../../components/LoadError'
import { ContractWorkspace } from '../../components/projectDetail/ContractWorkspace'
import { isAccessDenied } from '../../data/accessDenied'
import type { TFn } from '../../data/i18n'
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
        isOwner={session?.role === 'CUSTOMER'}
        t={t}
        onChanged={project.refetch}
      />
    </div>
  )
}
