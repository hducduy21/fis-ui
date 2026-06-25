import { apiClient } from './client'
import type { ApiResult } from './types'

export interface ChatChannelResponse {
  id: string
  name: string
  type: 'SUPPORT' | 'PROJECT'
  projectId: string | null
  createdAt: string
  lastMessageAt: string | null
  unreadCount: number
}

export interface ChatChannelsGrouped {
  projectChannels: ChatChannelResponse[]
  supportChannels: ChatChannelResponse[]
}

export interface ChatMessageResponse {
  id: string
  channelId: string
  senderId: string
  senderName: string
  senderRole: 'CUSTOMER' | 'ADMIN'
  content: string
  createdAt: string
}

export interface UnreadCountResponse {
  channelId: string
  unreadCount: number
}

export const chatApi = {
  getChannels: () =>
    apiClient
      .get<ApiResult<ChatChannelsGrouped>>('/api/chat/channels')
      .then((r) => r.data.data ?? { projectChannels: [], supportChannels: [] }),

  getMessages: (channelId: string, page = 0, size = 50) =>
    apiClient
      .get<ApiResult<ChatMessageResponse[]>>(`/api/chat/channels/${channelId}/messages`, {
        params: { page, size },
      })
      .then((r) => r.data.data ?? []),

  markAsRead: (channelId: string) =>
    apiClient
      .post<ApiResult<null>>(`/api/chat/channels/${channelId}/read`)
      .then((r) => r.data),
}
