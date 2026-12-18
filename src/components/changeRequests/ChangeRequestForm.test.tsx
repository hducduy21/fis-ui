import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../api/client'
import { makeT } from '../../data/i18n'
import { ChangeRequestForm } from './ChangeRequestForm'

vi.mock('../../api/client', () => ({
  apiClient: { post: vi.fn(), get: vi.fn() },
  isAccountCode: () => false,
}))

const t = makeT('en')
const onCreated = vi.fn()
const onCancel = vi.fn()
const png = new File(['x'], 'shot.png', { type: 'image/png' })

const title = () => screen.getByRole('textbox', { name: `${t('cr.form.title')} *` })
const description = () => screen.getByRole('textbox', { name: `${t('cr.form.description')} *` })
const submit = () => fireEvent.click(screen.getByRole('button', { name: t('cr.form.submit') }))
const pick = (...files: File[]) =>
  fireEvent.change(screen.getByLabelText(t('cr.form.files')), { target: { files } })

function fill() {
  fireEvent.change(title(), { target: { value: '  Export  ' } })
  fireEvent.change(description(), { target: { value: 'line 1\nline 2' } })
}

describe('ChangeRequestForm', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(apiClient.post).mockResolvedValue({
      data: { success: true, message: '', data: { id: 'c1' } },
    })
    render(<ChangeRequestForm projectId="p1" t={t} onCreated={onCreated} onCancel={onCancel} />)
  })
  afterEach(cleanup)

  it('blocks an empty form and sends nothing', () => {
    submit()
    expect(screen.getByText(t('cr.errors.titleRequired'))).toBeTruthy()
    expect(screen.getByText(t('cr.errors.descriptionRequired'))).toBeTruthy()
    expect(title().getAttribute('aria-invalid')).toBe('true')
    expect(apiClient.post).not.toHaveBeenCalled()
  })

  it('rejects a wrong file type with its own message and can remove a chosen file', () => {
    pick(png)
    pick(new File(['x'], 'a.txt', { type: 'text/plain' }))
    expect(screen.getByRole('alert').textContent).toContain(t('cr.errors.INVALID_FILE_TYPE'))
    expect(screen.getByRole('alert').textContent).toContain('a.txt')
    expect(screen.getByText('shot.png')).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: t('cr.form.removeFile', { name: 'shot.png' }) }),
    )
    expect(screen.queryByText('shot.png')).toBeNull()
  })

  it('keeps the valid files of a pick and lists a message per refused file (BUG-118)', async () => {
    fill()
    const big = new File(['x'], 'big.png', { type: 'image/png' })
    Object.defineProperty(big, 'size', { value: 20 * 1024 * 1024 + 1 })
    pick(png, new File(['x'], 'bad.exe', { type: 'application/x-msdownload' }), big)
    expect(screen.getByText('shot.png')).toBeTruthy()
    const alert = screen.getByRole('alert').textContent ?? ''
    expect(alert).toContain(`bad.exe: ${t('cr.errors.INVALID_FILE_TYPE')}`)
    expect(alert).toContain(`big.png: ${t('cr.errors.FILE_TOO_LARGE')}`)
    submit()
    await waitFor(() => expect(onCreated).toHaveBeenCalled())
    const form = vi.mocked(apiClient.post).mock.calls[0][1] as FormData
    expect((form.getAll('files') as File[]).map((f) => f.name)).toEqual(['shot.png'])
  })

  it('accepts files up to the limit and refuses the rest one by one', () => {
    pick(...Array.from({ length: 11 }, (_, i) => new File(['x'], `${i}.png`, { type: 'image/png' })))
    expect(screen.getByRole('alert').textContent).toContain(`10.png: ${t('cr.errors.TOO_MANY_FILES')}`)
    expect(screen.getByText('9.png')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: t('cr.form.dismissPick') }))
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('posts the multipart parts and reports the new id', async () => {
    fill()
    pick(png)
    submit()
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith('c1'))
    const [url, body] = vi.mocked(apiClient.post).mock.calls[0]
    expect(url).toBe('/api/projects/p1/change-requests')
    const form = body as FormData
    expect(form.get('title')).toBe('Export')
    expect(form.get('description')).toBe('line 1\nline 2')
    expect((form.getAll('files') as File[]).map((f) => f.name)).toEqual(['shot.png'])
  })

  it('shows a localized error and allows a retry', async () => {
    vi.mocked(apiClient.post).mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 400, data: { code: 'CHANGE_REQUEST_NOT_ALLOWED', message: 'raw' } },
    })
    fill()
    submit()
    expect((await screen.findByRole('alert')).textContent).toBe(
      t('cr.errors.CHANGE_REQUEST_NOT_ALLOWED'),
    )
    submit()
    await waitFor(() => expect(onCreated).toHaveBeenCalled())
  })

  it('shows 400 fieldErrors under the field (BUG-119)', async () => {
    vi.mocked(apiClient.post).mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 400,
        data: { code: 'VALIDATION_ERROR', message: 'x', data: { fieldErrors: { title: 'bad' } } },
      },
    })
    fill()
    submit()
    expect(await screen.findByText(t('cr.errors.titleInvalid'))).toBeTruthy()
    expect(title().getAttribute('aria-invalid')).toBe('true')
  })

  it('cancels without submitting', () => {
    fill()
    fireEvent.click(screen.getByRole('button', { name: t('cr.form.cancel') }))
    expect(onCancel).toHaveBeenCalled()
    expect(apiClient.post).not.toHaveBeenCalled()
  })

  it('accepts files dropped on the attachment area', () => {
    const file = new File(['x'], 'drop.png', { type: 'image/png' })
    fireEvent.drop(screen.getByText(t('changeRequest.dropTitle')), {
      dataTransfer: { files: [file] },
    })
    expect(screen.getByText('drop.png')).toBeTruthy()
  })

  it('shows the length limits as hints', () => {
    expect(screen.getByText(new RegExp(`${t('changeRequest.titleHint')} · 0/255`))).toBeTruthy()
  })
})
