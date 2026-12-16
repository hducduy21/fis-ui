import { projectsApi } from '../api/projects'
import { usePdfBlob } from './usePdfBlob'

export function useContractPdf(projectId: string) {
  return usePdfBlob(projectId, projectsApi.contract)
}
