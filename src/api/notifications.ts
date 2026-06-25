import { apiClient } from './client'
import type { ApiResult, NotificationResponse } from './types'

export const notificationsApi = {
  list: () =>
    apiClient
      .get<ApiResult<NotificationResponse[]>>('/api/notifications')
      .then((r) => r.data),

  markRead: (id: string) =>
    apiClient
      .patch<ApiResult<NotificationResponse>>(`/api/notifications/${id}/read`)
      .then((r) => r.data),

  markAllRead: () =>
    apiClient
      .patch<ApiResult<null>>('/api/notifications/read-all')
      .then((r) => r.data),
}
