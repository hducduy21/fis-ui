import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../api/admin'
import type { ProjectDetailResponse, ProjectStep } from '../api/types'
import { makeT } from '../data/i18n'
import { ContractNotice } from './ContractNotice'
import { GenerateContractAction } from './GenerateContractAction'

vi.mock('../api/admin', () => ({ adminApi: { generateContract: vi.fn() } }))

const generate = vi.mocked(adminApi.generateContract)
const t = makeT('en')

function project(step: ProjectStep): ProjectDetailResponse {
  const contractAvailable = step === 'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN'
  const contract = contractAvailable ? { number: 'FP-2026-0001', type: 'FIXED_PRICE' } : null
  return {
    id: 'p1',
    stage: 'CONFIRM',
    status: 'ACTIVE',
    step,
    contract,
    contractAvailable,
  } as ProjectDetailResponse
}

function httpError(message: string) {
  return { isAxiosError: true, response: { data: { success: false, message } } }
}

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('GenerateContractAction', () => {
  it('renders nothing at other steps', () => {
    const { container } = render(
      <GenerateContractAction
        t={t}
        project={project('CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN')}
        onSettled={vi.fn()}
      />,
    )
    expect(container.innerHTML).toBe('')
  })

  it('generates, keeps the success message after the step moves on, and refetches', async () => {
    generate.mockResolvedValue({ success: true, message: 'ok', data: null })
    const onSettled = vi.fn()
    const { rerender } = render(
      <GenerateContractAction
        t={t}
        project={project('CONFIRM_PRICE_CONFIRMED')}
        onSettled={onSettled}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Generate contract' }))
    expect(screen.getByRole('button').textContent).toBe('Generating…')
    await screen.findByRole('status')
    expect(generate).toHaveBeenCalledWith('p1')
    expect(onSettled).toHaveBeenCalledOnce()

    rerender(
      <GenerateContractAction
        t={t}
        project={project('CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN')}
        onSettled={onSettled}
      />,
    )
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('status').textContent).toContain('Contract generated')
  })

  it('does not claim a notification when regenerating a legacy contract', async () => {
    generate.mockResolvedValue({ success: true, message: 'ok', data: null })
    const legacy = {
      ...project('CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN'),
      contract: null,
      contractAvailable: false,
    }
    render(<GenerateContractAction t={t} project={legacy} onSettled={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Generate contract' }))
    expect((await screen.findByRole('status')).textContent).toBe('Contract regenerated.')
  })

  it.each([
    ["This action is not allowed at the project's current step", 'no longer at a step'],
    ['Failed to generate the contract', 'generation failed'],
    ['The contract template (reports/contract.jrxml) is missing', 'template is missing'],
    ['Something else', 'Something else'],
  ])('shows an error for "%s" and allows another try', async (message, shown) => {
    generate.mockRejectedValue(httpError(message))
    const onSettled = vi.fn()
    render(
      <GenerateContractAction
        t={t}
        project={project('CONFIRM_CONTRACT_GENERATING')}
        onSettled={onSettled}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Retry contract generation' }))
    expect((await screen.findByRole('alert')).textContent).toContain(shown)
    expect(screen.getByRole<HTMLButtonElement>('button').disabled).toBe(false)
    expect(onSettled).toHaveBeenCalledOnce()
  })
})

describe('ContractNotice', () => {
  it.each([
    ['CONFIRM_CONTRACT_GENERATING', 'Generating contract'],
    ['CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN', 'Contract ready, awaiting your signature'],
  ] as const)('describes %s', (step, text) => {
    render(<ContractNotice t={t} project={project(step)} />)
    expect(screen.getByRole('status').textContent).toBe(text)
  })

  it('is hidden at other steps', () => {
    render(<ContractNotice t={t} project={project('CONFIRM_PRICE_CONFIRMED')} />)
    expect(screen.queryByRole('status')).toBeNull()
  })
})
