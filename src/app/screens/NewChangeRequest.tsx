import { useNavigate, useParams } from 'react-router-dom'
import { ChangeRequestForm } from '../../components/changeRequests/ChangeRequestForm'
import type { TFn } from '../../data/i18n'

export function ScreenNewChangeRequest({ t }: { t: TFn }) {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const project = `/app/projects/${id}`

  return (
    <div className="rsp-page">
      <div className="mx-auto max-w-[720px]">
        <h1 className="orivo-display mt-0 mb-4 text-2xl font-bold text-(--app-ink)">
          {t('cr.new')}
        </h1>
        <ChangeRequestForm
          projectId={id}
          t={t}
          onCancel={() => navigate(`${project}?tab=change-requests`)}
          onCreated={(crId) => navigate(`${project}/change-requests/${crId}`, { replace: true })}
        />
      </div>
    </div>
  )
}
