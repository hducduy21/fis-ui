import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../api/admin'
import type { ProjectDetailResponse } from '../api/types'
import { makeT } from '../data/i18n'
import { VerifyIdentityBlock } from './VerifyIdentityBlock'

vi.mock('../api/admin', () => ({ adminApi: { verifyIdentity: vi.fn() } }))

const t = makeT('en')
const verify = vi.mocked(adminApi.verifyIdentity)
const onUpdated = vi.fn()
const STEP = 'CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION'

function project(extra: Partial<ProjectDetailResponse> = {}): ProjectDetailResponse {
  return {
    id: 'p1',
    stage: 'CONFIRM',
    status: 'ACTIVE',
    step: STEP,
    ...extra,
  } as ProjectDetailResponse
}
const btn = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Verify identity' })
const reject = (code: string) =>
  verify.mockRejectedValue({
    isAxiosError: true,
    response: { data: { code, message: 'raw text' } },
  })

describe('VerifyIdentityBlock', () => {
  beforeEach(() => vi.resetAllMocks())
  afterEach(cleanup)

  it('shows the button at the identity step of an active project', () => {
    render(<VerifyIdentityBlock project={project()} t={t} onUpdated={onUpdated} />)
    expect(btn().disabled).toBe(false)
  })

  it.each([
    ['other step', { step: 'CONFIRM_CONTRACT_SIGNED' }],
    ['cancelled', { status: 'CANCELLED' }],
  ])('renders nothing for %s', (_n, extra) => {
    const { container } = render(
      <VerifyIdentityBlock
        project={project(extra as Partial<ProjectDetailResponse>)}
        t={t}
        onUpdated={onUpdated}
      />,
    )
    expect(container.innerHTML).toBe('')
  })

  it('shows the verified state with time and no button', () => {
    render(
      <VerifyIdentityBlock
        project={project({ identityVerifiedAt: '2026-12-15T03:00:00Z' })}
        t={t}
        onUpdated={onUpdated}
      />,
    )
    expect(screen.getByRole('status').textContent).toContain('Identity verified')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('keeps the verified time after Orivo signed (BUG-084)', () => {
    render(
      <VerifyIdentityBlock
        project={project({ step: 'CONFIRM_CONTRACT_SIGNED', identityVerifiedAt: '2026-12-15T03:00:00Z' })}
        t={t}
        onUpdated={onUpdated}
      />,
    )
    expect(screen.getByRole('status').textContent).toContain('Identity verified')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows nothing outside the identity step when never verified', () => {
    const { container } = render(
      <VerifyIdentityBlock project={project({ step: 'CONFIRM_CONTRACT_SIGNED' })} t={t} onUpdated={onUpdated} />,
    )
    expect(container.textContent).toBe('')
  })

  it('click calls the endpoint once even on double click and reports the project', async () => {
    const updated = project({ identityVerifiedAt: '2026-12-15T03:00:00Z' })
    verify.mockResolvedValue({ success: true, message: '', data: updated })
    render(<VerifyIdentityBlock project={project()} t={t} onUpdated={onUpdated} />)
    const button = btn()
    fireEvent.click(button)
    fireEvent.click(button)
    await waitFor(() => expect(onUpdated).toHaveBeenCalledWith(updated))
    expect(verify).toHaveBeenCalledTimes(1)
    expect(verify).toHaveBeenCalledWith('p1')
  })

  it('maps a code to localized text, refetches on INVALID_STEP and keeps the error after the step changes', async () => {
    reject('INVALID_STEP')
    const { rerender } = render(
      <VerifyIdentityBlock project={project()} t={t} onUpdated={onUpdated} />,
    )
    fireEvent.click(btn())
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe(t('contractView.identity.errors.INVALID_STEP'))
    expect(onUpdated).toHaveBeenCalledWith()
    rerender(
      <VerifyIdentityBlock
        project={project({ step: 'CONFIRM_CONTRACT_SIGNED' })}
        t={t}
        onUpdated={onUpdated}
      />,
    )
    expect(screen.getByRole('alert').textContent).toBe(
      t('contractView.identity.errors.INVALID_STEP'),
    )
  })

  it('refetches on PROJECT_NOT_ACTIVE, uses generic text for unknown codes without refetch', async () => {
    reject('PROJECT_NOT_ACTIVE')
    render(<VerifyIdentityBlock project={project()} t={t} onUpdated={onUpdated} />)
    fireEvent.click(btn())
    await screen.findByRole('alert')
    expect(onUpdated).toHaveBeenCalledWith()
    cleanup()
    onUpdated.mockClear()
    reject('SOMETHING_ELSE')
    render(<VerifyIdentityBlock project={project()} t={t} onUpdated={onUpdated} />)
    fireEvent.click(btn())
    expect((await screen.findByRole('alert')).textContent).toBe(
      t('contractView.identity.errors.generic'),
    )
    expect(onUpdated).not.toHaveBeenCalled()
  })
})
