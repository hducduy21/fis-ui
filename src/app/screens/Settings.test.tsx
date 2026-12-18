import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { userApi } from '../../api/user'
import { makeT } from '../../data/i18n'
import type { TFn } from '../../data/i18n'
import { ScreenSettings } from './Settings'

const logout = vi.fn().mockResolvedValue(undefined)
vi.mock('../../auth/AuthContext', () => ({ useAuth: () => ({ logout }) }))

vi.mock('../../api/user', () => ({
  userApi: {
    notificationPreferences: vi.fn(),
    updateNotificationPreferences: vi.fn(),
    uploadAvatar: vi.fn(),
  },
}))

const prefs = {
  stageChanges: true,
  stageChangesEmail: true,
  paymentReceipts: true,
  paymentReceiptsEmail: true,
  teamMessages: true,
  teamMessagesEmail: true,
  productUpdates: false,
  productUpdatesEmail: false,
}

function renderSettings(t: TFn, url = '/app/settings') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <ScreenSettings t={t} />
    </MemoryRouter>,
  )
}

describe('ScreenSettings notification preferences', () => {
  beforeEach(() => {
    vi.mocked(userApi.notificationPreferences).mockResolvedValue({ success: true, message: '', data: prefs })
    vi.mocked(userApi.updateNotificationPreferences).mockResolvedValue({ success: true, message: '', data: prefs })
  })
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('opens the Notifications tab from ?tab=notifications (email link)', async () => {
    renderSettings(makeT('en'), '/app/settings?tab=notifications')
    expect(await screen.findByRole('button', { name: 'Save preferences' })).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: 'Profile' }))
    expect(screen.queryByRole('button', { name: 'Save preferences' })).toBeNull()
  })

  it.each(['/app/settings', '/app/settings?tab=unknown'])('opens Profile for %s', (url) => {
    renderSettings(makeT('en'), url)
    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.getByLabelText('Full name')).toBeTruthy()
  })

  it('saves preferences without any proposal fields', async () => {
    renderSettings(makeT('en'))
    fireEvent.click(await screen.findByText('Notifications'))
    expect(screen.queryByText(/proposal/i)).toBeNull()
    await waitFor(() => expect((screen.getAllByRole('switch')[0] as HTMLInputElement).disabled).toBe(false))
    fireEvent.click(screen.getAllByRole('switch')[1])
    fireEvent.click(screen.getByRole('button', { name: 'Save preferences' }))
    await waitFor(() => expect(userApi.updateNotificationPreferences).toHaveBeenCalled())
    const sent = vi.mocked(userApi.updateNotificationPreferences).mock.calls[0][0]
    expect(Object.keys(sent).some((k) => k.toLowerCase().includes('proposal'))).toBe(false)
    expect(sent.stageChanges).toBe(true)
  })

  it('shows a localized error with retry and blocks saving when loading fails (BUG-072)', async () => {
    vi.mocked(userApi.notificationPreferences)
      .mockRejectedValueOnce(new Error('500'))
      .mockResolvedValueOnce({ success: true, message: '', data: { ...prefs, teamMessages: false } })
    renderSettings(makeT('en'))
    fireEvent.click(await screen.findByText('Notifications'))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Could not load your notification preferences')
    const save = screen.getByRole('button', { name: 'Save preferences' }) as HTMLInputElement
    expect(save.disabled).toBe(true)
    for (const sw of screen.getAllByRole('switch')) expect((sw as HTMLInputElement).disabled).toBe(true)
    fireEvent.click(save)
    expect(userApi.updateNotificationPreferences).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    await waitFor(() => expect((screen.getAllByRole('switch')[0] as HTMLInputElement).disabled).toBe(false))
    fireEvent.click(screen.getAllByRole('switch')[0])
    fireEvent.click(screen.getByRole('button', { name: 'Save preferences' }))
    await waitFor(() => expect(userApi.updateNotificationPreferences).toHaveBeenCalled())
    expect(vi.mocked(userApi.updateNotificationPreferences).mock.calls[0][0].teamMessages).toBe(false)
  })

  it('shows a localized Vietnamese load error', async () => {
    vi.mocked(userApi.notificationPreferences).mockRejectedValue(new Error('500'))
    renderSettings(makeT('vi'))
    fireEvent.click(await screen.findByText('Thông báo'))
    expect((await screen.findByRole('alert')).textContent).toContain('Không tải được tuỳ chọn thông báo')
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeTruthy()
  })

  it('exposes each toggle as a labelled switch with on/off state (BUG-073)', async () => {
    renderSettings(makeT('en'))
    fireEvent.click(await screen.findByText('Notifications'))
    await waitFor(() => expect((screen.getAllByRole('switch')[0] as HTMLInputElement).disabled).toBe(false))
    const switches = screen.getAllByRole('switch')
    expect(switches).toHaveLength(8)
    for (const sw of switches) expect(sw.getAttribute('aria-label')).toBeTruthy()
    const first = switches[0]
    expect((first as HTMLInputElement).checked).toBe(true)
    expect((switches[6] as HTMLInputElement).checked).toBe(false)
    fireEvent.click(first)
    expect((first as HTMLInputElement).checked).toBe(false)
    const name = first.getAttribute('aria-label') ?? ''
    expect(screen.getByRole('switch', { name })).toBe(first)
  })
})

describe('ScreenSettings v2 layout (US-84)', () => {
  beforeEach(() => {
    vi.mocked(userApi.notificationPreferences).mockResolvedValue({
      success: true,
      message: '',
      data: { ...prefs, teamMessagesEmail: false },
    })
  })
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('shows the team-message email switch ON and non-editable', async () => {
    renderSettings(makeT('en'), '/app/settings?tab=notifications')
    const locked = (await screen.findByRole('switch', {
      name: 'Team messages: Email',
    })) as HTMLInputElement
    expect(locked.checked).toBe(true)
    expect(locked.disabled).toBe(true)
  })

  it('does not render a 2FA row on the Security tab', () => {
    renderSettings(makeT('en'), '/app/settings?tab=security')
    expect(screen.getByLabelText('Current password')).toBeTruthy()
    expect(screen.queryByText(/two-factor|authenticator/i)).toBeNull()
  })

  it('validates the new password locally (min 8, confirmation)', () => {
    renderSettings(makeT('en'), '/app/settings?tab=security')
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'short' } })
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }))
    expect(screen.getAllByRole('alert').length).toBe(2)
  })
})

describe('ScreenSettings avatar upload error (BUG-076)', () => {
  beforeEach(() => {
    vi.mocked(userApi.notificationPreferences).mockResolvedValue({ success: true, message: '', data: prefs })
  })
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('shows localized text, not the backend message', async () => {
    vi.mocked(userApi.uploadAvatar).mockRejectedValue({
      isAxiosError: true,
      response: { status: 400, data: { code: 'INVALID_AVATAR_FILE_TYPE', message: 'Only PNG and JPG images are allowed' } },
    })
    const t = makeT('vi')
    const { container } = renderSettings(t)
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, { target: { files: [new File(['x'], 'fake-avatar.png', { type: 'image/png' })] } })
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe(t('uploadErrors.avatar.INVALID_AVATAR_FILE_TYPE'))
  })
})

describe('ScreenSettings sign out', () => {
  it('signs out from the settings page', async () => {
    vi.mocked(userApi.notificationPreferences).mockResolvedValue({ success: true, message: '', data: prefs })
    const t = makeT('vi')
    renderSettings(t)
    fireEvent.click(screen.getByRole('button', { name: t('set.sign_out') }))
    await waitFor(() => expect(logout).toHaveBeenCalled())
  })
})
