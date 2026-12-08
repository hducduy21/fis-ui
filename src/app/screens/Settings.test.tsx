import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { userApi } from '../../api/user'
import { makeT } from '../../data/i18n'
import { ScreenSettings } from './Settings'

vi.mock('../../api/user', () => ({
  userApi: {
    notificationPreferences: vi.fn(),
    updateNotificationPreferences: vi.fn(),
  },
}))

const prefs = {
  stageChanges: true,
  stageChangesEmail: true,
  paymentReceipts: true,
  paymentReceiptsEmail: true,
  teamMessages: true,
  productUpdates: false,
  productUpdatesEmail: false,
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

  it('saves preferences without any proposal fields', async () => {
    render(<ScreenSettings t={makeT('en')} />)
    fireEvent.click(await screen.findByText('Notifications'))
    expect(screen.queryByText(/proposal/i)).toBeNull()
    fireEvent.click(await screen.findByText('Save preferences'))
    await waitFor(() => expect(userApi.updateNotificationPreferences).toHaveBeenCalled())
    const sent = vi.mocked(userApi.updateNotificationPreferences).mock.calls[0][0]
    expect(Object.keys(sent).some((k) => k.toLowerCase().includes('proposal'))).toBe(false)
    expect(sent.stageChanges).toBe(true)
  })
})
