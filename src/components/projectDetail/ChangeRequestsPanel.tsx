import { ScreenChangeRequestDetail } from '../../app/screens/ChangeRequestDetail'
import type { ProjectStatus, ProjectStep } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { ChangeRequestSection } from '../changeRequests/ChangeRequestSection'

interface Props {
  project: { id: string; step: ProjectStep; status: ProjectStatus }
  area: 'app' | 'admin'
  crId: string | undefined
  t: TFn
  /** Admin marked a CR invoice as paid: the project's totals changed. */
  onInvoicePaid?: () => void
  /** UI v2 look of the list (customer screen). */
  v2?: boolean
}

/** The CR list, or the CR that is open. */
export function ChangeRequestsPanel({ project, area, crId, t, onInvoicePaid, v2 }: Props) {
  if (!crId) return <ChangeRequestSection v2={v2} project={project} area={area} t={t} />
  return (
    <ScreenChangeRequestDetail
      key={crId}
      t={t}
      area={area}
      embedded={{ projectId: project.id, crId }}
      onInvoicePaid={onInvoicePaid}
    />
  )
}
