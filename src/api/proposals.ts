import { apiClient } from './client'
import type { ApiResult, ProposalResponse, ProposalCommentResponse } from './types'

export const proposalsApi = {
  list: (projectId: string) =>
    apiClient
      .get<ApiResult<ProposalResponse[]>>(`/api/projects/${projectId}/proposals`)
      .then((r) => r.data),

  get: (projectId: string, proposalId: string) =>
    apiClient
      .get<ApiResult<ProposalResponse>>(`/api/projects/${projectId}/proposals/${proposalId}`)
      .then((r) => r.data),

  create: (projectId: string, data: { previewUrl?: string; note?: string }) =>
    apiClient
      .post<ApiResult<ProposalResponse>>(`/api/projects/${projectId}/proposals`, data)
      .then((r) => r.data),

  decide: (projectId: string, proposalId: string, decision: 'approve' | 'revise', comment?: string) =>
    apiClient
      .post<ApiResult<ProposalResponse>>(
        `/api/projects/${projectId}/proposals/${proposalId}/decision`,
        { decision, comment },
      )
      .then((r) => r.data),

  comments: (projectId: string, proposalId: string) =>
    apiClient
      .get<ApiResult<ProposalCommentResponse[]>>(
        `/api/projects/${projectId}/proposals/${proposalId}/comments`,
      )
      .then((r) => r.data),

  addComment: (projectId: string, proposalId: string, text: string) =>
    apiClient
      .post<ApiResult<ProposalCommentResponse>>(
        `/api/projects/${projectId}/proposals/${proposalId}/comments`,
        { text },
      )
      .then((r) => r.data),
}
