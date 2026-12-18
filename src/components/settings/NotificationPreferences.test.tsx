import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { userApi } from '../../api/user'
import type { NotificationPreferenceResponse } from '../../api/types'
import { makeT } from '../../data/i18n'
import { NotificationPreferences } from './NotificationPreferences'

vi.mock('../../api/user', () => ({
  userApi: { notificationPreferences: vi.fn(), updateNotificationPreferences: vi.fn() },
}))

const prefs: NotificationPreferenceResponse = {
  stageChanges: true,
  stageChangesEmail: true,
  paymentReceipts: true,
  paymentReceiptsEmail: true,
  teamMessages: true,
  teamMessagesEmail: true,
  productUpdates: false,
  productUpdatesEmail: false,
  emailLanguage: 'vi',
}
const ok = (data: NotificationPreferenceResponse) => ({ success: true, message: '', data })

const saveButton = () =>
  screen.getByRole('button', { name: /Save preferences|Saving/ }) as HTMLButtonElement
const language = () => screen.getByLabelText('Email language') as HTMLSelectElement
const emailSwitch = () => screen.getByRole('switch', { name: 'Project progress: Email' })

async function setup(admin = false) {
  render(<NotificationPreferences t={makeT('en')} email="a@b.co" admin={admin} />)
  await waitFor(() => expect(language().disabled).toBe(false))
}

describe('NotificationPreferences', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(userApi.notificationPreferences).mockResolvedValue(ok(prefs))
    vi.mocked(userApi.updateNotificationPreferences).mockImplementation((data) =>
      Promise.resolve(ok(data as NotificationPreferenceResponse)),
    )
  })
  afterEach(cleanup)

  it('shows the account email and keeps Save disabled while unchanged', async () => {
    await setup()
    expect(screen.getByText(/a@b\.co/)).toBeTruthy()
    expect(screen.getAllByRole('switch')).toHaveLength(8)
    expect(saveButton().disabled).toBe(true)
    fireEvent.click(emailSwitch())
    expect(saveButton().disabled).toBe(false)
    fireEvent.click(emailSwitch())
    expect(saveButton().disabled).toBe(true)
  })

  it('sends every boolean with the email language and reports success', async () => {
    await setup()
    fireEvent.change(language(), { target: { value: 'en' } })
    fireEvent.click(saveButton())
    expect(await screen.findByText(makeT('en')('common.saved'))).toBeTruthy()
    expect(userApi.updateNotificationPreferences).toHaveBeenCalledWith({
      ...prefs,
      emailLanguage: 'en',
    })
    expect(language().value).toBe('en')
    expect(saveButton().disabled).toBe(true)
  })

  it('disables the controls while saving', async () => {
    vi.mocked(userApi.updateNotificationPreferences).mockReturnValue(new Promise(() => {}))
    await setup()
    fireEvent.click(emailSwitch())
    fireEvent.click(saveButton())
    expect(saveButton().textContent).toBe('Saving…')
    expect(saveButton().disabled).toBe(true)
    expect(language().disabled).toBe(true)
  })

  it('keeps the choices and shows the errors when saving fails', async () => {
    vi.mocked(userApi.updateNotificationPreferences).mockRejectedValue({
      isAxiosError: true,
      response: { status: 400, data: { data: { fieldErrors: { emailLanguage: 'bad' } } } },
    })
    await setup()
    fireEvent.click(emailSwitch())
    fireEvent.click(saveButton())
    expect((await screen.findByRole('alert')).textContent).toBe(makeT('en')('common.saveFailed'))
    expect(emailSwitch().getAttribute('aria-checked')).toBe('false')
    expect(screen.getByText('Choose Vietnamese or English.')).toBeTruthy()
    expect(saveButton().disabled).toBe(false)
  })

  it('has an email switch for team messages, sent in the PUT, with the batching helper', async () => {
    await setup()
    expect(screen.getByText(/about 5 minutes later/)).toBeTruthy()
    const sw = screen.getByRole('switch', { name: 'Team messages: Email' })
    expect(sw.getAttribute('aria-checked')).toBe('true')
    fireEvent.click(sw)
    fireEvent.click(saveButton())
    expect(await screen.findByText(makeT('en')('common.saved'))).toBeTruthy()
    expect(userApi.updateNotificationPreferences).toHaveBeenCalledWith({
      ...prefs,
      teamMessagesEmail: false,
    })
  })

  it('describes project progress for admins', async () => {
    await setup(true)
    expect(screen.getByText('New projects, price responses, contract actions')).toBeTruthy()
  })
})
