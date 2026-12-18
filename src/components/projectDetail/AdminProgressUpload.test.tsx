import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AxiosError } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { progressApi } from '../../api/progress'
import type { ProjectProgressResponse, ProjectStatus } from '../../api/types'
import { makeT } from '../../data/i18n'
import { PROGRESS_MAX_BYTES } from '../../data/progressUpload'
import { AdminProgressUpload } from './AdminProgressUpload'

vi.mock('../../api/progress', () => ({
  progressApi: { get: vi.fn(), upload: vi.fn(), exportCurrent: vi.fn(), sample: vi.fn() },
}))

const t = makeT('en')
const progress: ProjectProgressResponse = {
  schemaVersion: 1,
  uploadedAt: '2026-12-13T05:04:03Z',
  backlog: [],
  epics: [],
  changeRequests: [],
}
const ok = <T,>(data: T) => ({ success: true, message: '', data })
const onUploaded = vi.fn()
const file = new File(['{}'], 'p.json', { type: 'application/json' })

async function open(data: ProjectProgressResponse | null, status: ProjectStatus = 'ACTIVE') {
  vi.mocked(progressApi.get).mockResolvedValue(ok(data))
  render(<AdminProgressUpload project={{ id: 'p1', status }} onUploaded={onUploaded} t={t} />)
  await screen.findByRole('heading', { name: t('progressUpload.title') })
}

const pick = (chosen: File) =>
  fireEvent.change(screen.getByLabelText(t('progressUpload.choose'), { selector: 'input' }), {
    target: { files: [chosen] },
  })
const button = (name: string) => screen.queryByRole('button', { name })

beforeEach(() => vi.resetAllMocks())
afterEach(cleanup)

describe('AdminProgressUpload (US-62)', () => {
  it('uploads at once when there is no data, then refetches', async () => {
    vi.mocked(progressApi.upload).mockResolvedValue(ok(progress))
    await open(null)
    expect(screen.getByText(t('progressUpload.empty'))).toBeTruthy()
    expect(button(t('progressUpload.current'))).toBeNull()
    expect(button(t('progressUpload.sample'))).toBeTruthy()
    vi.mocked(progressApi.get).mockResolvedValue(ok(progress))
    pick(file)
    expect(await screen.findByText(t('progressUpload.success'))).toBeTruthy()
    expect(await screen.findByText(/13 Dec 2026/)).toBeTruthy()
    expect(progressApi.upload).toHaveBeenCalledWith('p1', file)
    expect(onUploaded).toHaveBeenCalled()
  })

  it('asks before replacing data', async () => {
    vi.mocked(progressApi.upload).mockResolvedValue(ok(progress))
    await open(progress)
    expect(button(t('progressUpload.current'))).toBeTruthy()
    pick(file)
    expect(progressApi.upload).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: t('progressUpload.replace') }))
    await waitFor(() => expect(progressApi.upload).toHaveBeenCalledWith('p1', file))
  })

  it('lists validation errors by path', async () => {
    vi.mocked(progressApi.upload).mockRejectedValue(
      new AxiosError('x', undefined, undefined, undefined, {
        status: 400,
        data: {
          code: 'INVALID_PROGRESS_DATA',
          data: {
            errors: [{ path: 'sprint.tasks[3].status', message: 'must be one of BLOCKED, DONE' }],
          },
        },
      } as never),
    )
    await open(null)
    pick(file)
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain(t('progressUpload.invalid'))
    expect(alert.textContent).toContain(
      `sprint.tasks[3].status: ${t('progressUpload.msg.oneOf', { values: 'BLOCKED, DONE' })}`,
    )
    expect(alert.textContent).not.toContain('must be one of')
  })

  it('refuses empty and oversized files without a request', async () => {
    await open(null)
    pick(new File([], 'e.json'))
    expect(screen.getByRole('alert').textContent).toBe(t('progressUpload.errors.NO_FILES_PROVIDED'))
    pick(new File([new Uint8Array(PROGRESS_MAX_BYTES + 1)], 'big.json'))
    expect(screen.getByRole('alert').textContent).toBe(t('progressUpload.errors.FILE_TOO_LARGE'))
    expect(progressApi.upload).not.toHaveBeenCalled()
  })

  it('hides upload for a cancelled project', async () => {
    await open(progress, 'CANCELLED')
    expect(button(t('progressUpload.choose'))).toBeNull()
    expect(button(t('progressUpload.current'))).toBeTruthy()
  })
})
