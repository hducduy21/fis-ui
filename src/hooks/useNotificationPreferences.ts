import { useState } from 'react'
import { userApi } from '../api/user'
import type { NotificationPreferenceResponse } from '../api/types'
import { fieldErrorsOf } from '../data/authRules'
import { useAsync } from './useAsync'

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

/**
 * The caller's notification preferences. Values come only from the server or from the user's own
 * edits, so unloaded defaults can never be PUT over the stored settings.
 */
export function useNotificationPreferences() {
  const { data, loading, error, refetch } = useAsync(userApi.notificationPreferences)
  const [stored, setStored] = useState<NotificationPreferenceResponse | null>(null)
  const [edited, setEdited] = useState<NotificationPreferenceResponse | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [languageRejected, setLanguageRejected] = useState(false)

  const loaded = stored ?? data
  const saved = loaded && { ...loaded, emailLanguage: loaded.emailLanguage ?? 'vi' }
  const values = edited ?? saved
  const dirty =
    !!edited &&
    !!saved &&
    (Object.keys(edited) as (keyof NotificationPreferenceResponse)[]).some(
      (k) => edited[k] !== saved[k],
    )

  function change(patch: Partial<NotificationPreferenceResponse>) {
    if (!values) return
    setEdited({ ...values, ...patch })
    setSaveState('idle')
    setLanguageRejected(false)
  }

  async function save() {
    if (!values || !dirty) return
    setSaveState('saving')
    setLanguageRejected(false)
    try {
      const result = await userApi.updateNotificationPreferences(values)
      // All booleans are sent, so what was sent is what is stored if the response has no body.
      setStored(result.data ?? values)
      setEdited(null)
      setSaveState('saved')
    } catch (err) {
      setLanguageRejected(!!fieldErrorsOf(err).emailLanguage)
      setSaveState('error')
    }
  }

  return {
    values,
    loading: loading && !loaded,
    failed: !!error && !loaded,
    refetch,
    dirty,
    saveState,
    languageRejected,
    change,
    save,
  }
}
