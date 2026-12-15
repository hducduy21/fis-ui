import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { Mock } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { projectsApi } from '../api/projects'
import { makeT } from '../data/i18n'
import { DownloadContractButton } from './DownloadContractButton'

vi.mock('../api/projects', () => ({ projectsApi: { downloadContract: vi.fn() } }))

const t = makeT('en')
const download = vi.mocked(projectsApi.downloadContract)

describe('DownloadContractButton', () => {
  let click: Mock<() => void>
  beforeEach(() => {
    vi.resetAllMocks()
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
    click = vi.fn<() => void>()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(click)
  })
  afterEach(cleanup)

  it('requests the attachment and saves with the header filename', async () => {
    download.mockResolvedValue({
      blob: new Blob(['x']),
      disposition: 'attachment; filename="HD-9.pdf"',
    })
    let saved = ''
    click.mockImplementation(function (this: HTMLAnchorElement) {
      saved = this.download
    })
    render(<DownloadContractButton projectId="p1" contractNumber="N-1" t={t} />)
    fireEvent.click(screen.getByRole('button', { name: t('contractView.downloadFile.button') }))
    await waitFor(() => expect(click).toHaveBeenCalled())
    expect(download).toHaveBeenCalledWith('p1')
    expect(saved).toBe('HD-9.pdf')
  })

  it('falls back to the contract number', async () => {
    download.mockResolvedValue({ blob: new Blob(['x']), disposition: null })
    let saved = ''
    click.mockImplementation(function (this: HTMLAnchorElement) {
      saved = this.download
    })
    render(<DownloadContractButton projectId="p1" contractNumber="N-1" t={t} />)
    fireEvent.click(screen.getByRole('button'))
    await waitFor(() => expect(click).toHaveBeenCalled())
    expect(saved).toBe('N-1.pdf')
  })

  it('shows a localized error for a JSON error blob', async () => {
    download.mockRejectedValue({
      isAxiosError: true,
      response: { data: new Blob([JSON.stringify({ code: 'CONTRACT_NOT_FOUND', message: 'raw' })]) },
    })
    render(<DownloadContractButton projectId="p1" t={t} />)
    fireEvent.click(screen.getByRole('button'))
    expect((await screen.findByRole('alert')).textContent).toBe(
      t('contractView.downloadFile.errors.CONTRACT_NOT_FOUND'),
    )
  })
})
