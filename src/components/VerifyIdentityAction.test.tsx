import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { projectsApi } from '../api/projects'
import type { ProjectDetailResponse, ProjectStep } from '../api/types'
import { makeT } from '../data/i18n'
import { IdentityVerificationBadge } from './IdentityVerificationBadge'
import { VerifyIdentityAction } from './VerifyIdentityAction'

vi.mock('../api/projects', () => ({ projectsApi: { requestIdentityVerification: vi.fn() } }))

const request = vi.mocked(projectsApi.requestIdentityVerification)
const t = makeT('en')
const AT = '2026-12-15T03:00:00Z'

function project(
  step: ProjectStep = 'CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION',
  extra: Partial<ProjectDetailResponse> = {},
): ProjectDetailResponse {
  return { id: 'p1', stage: 'CONFIRM', status: 'ACTIVE', step, ...extra } as ProjectDetailResponse
}

function httpError(code: string, message = 'raw backend text') {
  return { isAxiosError: true, response: { data: { success: false, message, code } } }
}

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('VerifyIdentityAction', () => {
  it('shows the button only at the identity step of an active project', () => {
    const { container, rerender } = render(
      <VerifyIdentityAction project={project()} t={t} onUpdated={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: 'Verify identity' })).toBeTruthy()
    rerender(
      <VerifyIdentityAction
        project={project('CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN')}
        t={t}
        onUpdated={vi.fn()}
      />,
    )
    expect(container.innerHTML).toBe('')
    rerender(
      <VerifyIdentityAction
        project={project(undefined, { status: 'CANCELLED' })}
        t={t}
        onUpdated={vi.fn()}
      />,
    )
    expect(container.innerHTML).toBe('')
  })

  it('shows the requested text instead of the button when already requested', () => {
    render(
      <VerifyIdentityAction
        project={project(undefined, { identityVerificationRequestedAt: AT })}
        t={t}
        onUpdated={vi.fn()}
      />,
    )
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('status').textContent).toContain('Verification requested at')
  })

  it('sends one request on double click and shows the requested state', async () => {
    const done = project(undefined, { identityVerificationRequestedAt: AT })
    request.mockResolvedValue({ success: true, message: 'ok', data: done })
    const onUpdated = vi.fn()
    render(<VerifyIdentityAction project={project()} t={t} onUpdated={onUpdated} />)
    const button = screen.getByRole('button', { name: 'Verify identity' })
    fireEvent.click(button)
    fireEvent.click(button)
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toContain('Verification requested at'),
    )
    expect(request).toHaveBeenCalledTimes(1)
    expect(request).toHaveBeenCalledWith('p1')
    expect(onUpdated).toHaveBeenCalledWith(done)
  })

  it('shows a localized message by code, never the raw text, and refetches when stale', async () => {
    request.mockRejectedValue(httpError('INVALID_STEP'))
    const onUpdated = vi.fn()
    render(<VerifyIdentityAction project={project()} t={t} onUpdated={onUpdated} />)
    fireEvent.click(screen.getByRole('button', { name: 'Verify identity' }))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe('This project changed. Reload the page.')
    expect(onUpdated).toHaveBeenCalledWith()
    expect(screen.getByRole('button', { name: 'Verify identity' }).hasAttribute('disabled')).toBe(
      false,
    )
  })

  it('BUG-075: keeps a localized PROJECT_NOT_ACTIVE error after the refetched project is cancelled', async () => {
    request.mockRejectedValue(httpError('PROJECT_NOT_ACTIVE'))
    const onUpdated = vi.fn()
    const { rerender } = render(
      <VerifyIdentityAction project={project()} t={t} onUpdated={onUpdated} />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Verify identity' }))
    await waitFor(() => expect(onUpdated).toHaveBeenCalledWith())
    rerender(
      <VerifyIdentityAction
        project={project(undefined, { status: 'CANCELLED' })}
        t={t}
        onUpdated={onUpdated}
      />,
    )
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).not.toContain('raw backend text')
    expect(alert.textContent).toBe(t('contractView.identity.errors.PROJECT_NOT_ACTIVE'))
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('falls back to a generic error for unknown codes', async () => {
    request.mockRejectedValue(httpError('SOMETHING'))
    render(<VerifyIdentityAction project={project()} t={t} onUpdated={vi.fn()} />)
    fireEvent.click(screen.getByRole('button'))
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Could not send the request. Please try again.',
    )
  })
})

describe('IdentityVerificationBadge', () => {
  it('shows requested with time, not requested, and nothing at other steps', () => {
    const { container, rerender } = render(
      <IdentityVerificationBadge
        project={project(undefined, { identityVerificationRequestedAt: AT })}
        t={t}
      />,
    )
    expect(screen.getByRole('status').textContent).toContain('Identity verification requested')
    rerender(<IdentityVerificationBadge project={project()} t={t} />)
    expect(screen.getByRole('status').textContent).toBe('Identity verification: not requested')
    rerender(
      <IdentityVerificationBadge
        project={project('CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN')}
        t={t}
      />,
    )
    expect(container.innerHTML).toBe('')
  })
})
