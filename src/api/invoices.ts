import { apiClient } from './client'
import type { ApiResult, InvoiceResponse, InvoiceStatsResponse, PayOsPaymentResponse } from './types'

export const invoicesApi = {
  list: () =>
    apiClient
      .get<ApiResult<InvoiceResponse[]>>('/api/invoices')
      .then((r) => r.data),

  stats: () =>
    apiClient
      .get<ApiResult<InvoiceStatsResponse>>('/api/invoices/stats')
      .then((r) => r.data),

  payos: (id: string) =>
    apiClient
      .post<ApiResult<PayOsPaymentResponse>>(`/api/invoices/${id}/payos`)
      .then((r) => r.data),
}
