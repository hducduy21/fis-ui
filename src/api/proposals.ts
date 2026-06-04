import { apiClient } from './client'
import type { ApiResult, ProposalResponse, ProposalCommentResponse } from './types'

export const proposalsApi = {
  list: (projectId: number) =>
    apiClient
      .get<ApiResult<ProposalResponse[]>>(`/api/projects/${projectId}/proposals`)
      .then((r) => r.data),

  get: (projectId: number, proposalId: number) =>
    apiClient
      .get<ApiResult<ProposalResponse>>(`/api/projects/${projectId}/proposals/${proposalId}`)
      .then((r) => r.data),

  create: (projectId: number, data: { previewUrl?: string; note?: string }) =>
    apiClient
      .post<ApiResult<ProposalResponse>>(`/api/projects/${projectId}/proposals`, data)
      .then((r) => r.data),

  decide: (projectId: number, proposalId: number, decision: 'approve' | 'revise', comment?: string) =>
    apiClient
      .post<ApiResult<ProposalResponse>>(
        `/api/projects/${projectId}/proposals/${proposalId}/decision`,
        { decision, comment },
      )
      .then((r) => r.data),

  comments: (projectId: number, proposalId: number) =>
    apiClient
      .get<ApiResult<ProposalCommentResponse[]>>(
        `/api/projects/${projectId}/proposals/${proposalId}/comments`,
      )
      .then((r) => r.data),

  addComment: (projectId: number, proposalId: number, text: string) =>
    apiClient
      .post<ApiResult<ProposalCommentResponse>>(
        `/api/projects/${projectId}/proposals/${proposalId}/comments`,
        { text },
      )
      .then((r) => r.data),
}
