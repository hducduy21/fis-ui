import { invoicesApi } from '../../../api/invoices'
import { projectsApi } from '../../../api/projects'
import type { ProjectStep } from '../../../api/types'
import { useAsync } from '../../../hooks/useAsync'

/** Contract documents (metrics, appendices to sign) and, from BUILD, the invoice list (US-78). */
export function useBannerData(projectId: string, step: ProjectStep | undefined, active: boolean) {
  const docs = useAsync(
    () => Promise.resolve().then(() => projectsApi.contractDocuments(projectId)),
    [projectId, step],
  )
  const invoices = useAsync(
    () => Promise.resolve().then(() => invoicesApi.list()),
    [projectId, step],
    { enabled: active && (step === 'BUILD' || step === 'HANDOVER') },
  )
  return { documents: docs.data, invoices: invoices.data }
}
