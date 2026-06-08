import { apiClient } from './client'
import type {
  ApiResult, ProjectSummaryResponse, ProjectDetailResponse,
  ProjectActivityResponse, ProjectReferenceResponse, CreateProjectRequest,
  UpdateProjectLinksRequest,
} from './types'

export const projectsApi = {
  list: () =>
    apiClient
      .get<ApiResult<ProjectSummaryResponse[]>>('/api/projects')
      .then((r) => r.data),

  create: (data: CreateProjectRequest, files?: File[]) => {
    const form = new FormData()
    form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
    files?.forEach((f) => form.append('files', f))
    return apiClient
      .post<ApiResult<ProjectSummaryResponse>>('/api/projects', form, {
        headers: { 'Content-Type': undefined },
      })
      .then((r) => r.data)
  },

  get: (id: number) =>
    apiClient
      .get<ApiResult<ProjectDetailResponse>>(`/api/projects/${id}`)
      .then((r) => r.data),

  activity: (id: number) =>
    apiClient
      .get<ApiResult<ProjectActivityResponse[]>>(`/api/projects/${id}/activity`)
      .then((r) => r.data),

  references: (id: number) =>
    apiClient
      .get<ApiResult<ProjectReferenceResponse[]>>(`/api/projects/${id}/references`)
      .then((r) => r.data),

  reference: (id: number, referenceId: number) =>
    apiClient
      .get<ApiResult<ProjectReferenceResponse>>(`/api/projects/${id}/references/${referenceId}`)
      .then((r) => r.data),

  updateLinks: (id: number, body: UpdateProjectLinksRequest) =>
    apiClient
      .patch<ApiResult<ProjectDetailResponse>>(`/api/projects/${id}/links`, body)
      .then((r) => r.data),
}
