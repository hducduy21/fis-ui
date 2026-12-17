import { apiClient } from './client'
import type { ApiResult, ProjectProgressResponse } from './types'

/** Raw JSON file bytes (not wrapped in ApiResponse) and the attachment header. */
function file(url: string) {
  return apiClient.get<Blob>(url, { responseType: 'blob' }).then((r) => ({
    blob: r.data,
    disposition: (r.headers['content-disposition'] as string | undefined) ?? null,
  }))
}

export const progressApi = {
  /** `data` is null while nothing has been uploaded. */
  get: (projectId: string) =>
    apiClient
      .get<ApiResult<ProjectProgressResponse | null>>(`/api/projects/${projectId}/progress`)
      .then((r) => r.data),

  upload: (projectId: string, upload: File) => {
    const form = new FormData()
    form.append('file', upload)
    return apiClient
      .put<ApiResult<ProjectProgressResponse>>(`/api/admin/projects/${projectId}/progress`, form, {
        headers: { 'Content-Type': undefined },
      })
      .then((r) => r.data)
  },

  exportCurrent: (projectId: string) => file(`/api/admin/projects/${projectId}/progress/export`),

  sample: () => file('/api/admin/progress/sample'),
}
