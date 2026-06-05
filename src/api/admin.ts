import { apiClient } from './client'
import type { ApiResult, ProjectSummaryResponse, InvoiceResponse } from './types'

export const adminApi = {
  projects: () =>
    apiClient
      .get<ApiResult<ProjectSummaryResponse[]>>('/api/admin/projects')
      .then((r) => r.data),

  advanceStage: (id: number) =>
    apiClient
      .patch<ApiResult<ProjectSummaryResponse>>(`/api/admin/projects/${id}/stage`)
      .then((r) => r.data),

  assignLead: (id: number, leadId: number) =>
    apiClient
      .post<ApiResult<ProjectSummaryResponse>>(`/api/admin/projects/${id}/lead`, { leadId })
      .then((r) => r.data),

  invoices: () =>
    apiClient
      .get<ApiResult<InvoiceResponse[]>>('/api/admin/invoices')
      .then((r) => r.data),

  confirmPayment: (id: number) =>
    apiClient
      .patch<ApiResult<InvoiceResponse>>(`/api/admin/invoices/${id}/confirm`)
      .then((r) => r.data),

  setPrice: (id: number, price: number) =>
    apiClient
      .patch<ApiResult<ProjectSummaryResponse>>(`/api/admin/projects/${id}/price`, { price })
      .then((r) => r.data),
}
