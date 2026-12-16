import { apiClient } from './client'
import type { ApiResult, NotificationResponse, NotificationUnreadCountResponse } from './types'

export const notificationsApi = {
  list: () =>
    apiClient
      .get<ApiResult<NotificationResponse[]>>('/api/notifications')
      .then((r) => r.data),

  unreadCount: () =>
    apiClient
      .get<ApiResult<NotificationUnreadCountResponse>>('/api/notifications/unread-count')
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
