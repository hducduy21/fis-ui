import { useRef, useState } from 'react'
import axios from 'axios'
import { projectsApi } from '../api/projects'
import type { ProjectDetailResponse } from '../api/types'
import type { TFn } from '../data/i18n'
import {
  formatRequestTime,
  identityErrorText,
  isAwaitingIdentityVerification,
} from '../data/identityVerification'

interface Props {
  project: ProjectDetailResponse
  t: TFn
  /** Called with the refreshed project from the response, or with nothing after a failure that may mean a stale step. */
  onUpdated: (project?: ProjectDetailResponse) => void
}

/** Customer (owner) action: asks FIS to verify the identity after signing. */
export function VerifyIdentityAction({ project, t, onUpdated }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inFlight = useRef(false)
  const [requestedAt, setRequestedAt] = useState<string | null>(null)

  const awaiting = isAwaitingIdentityVerification(project)
  // BUG-075: after a stale-page failure the refetched project is no longer awaiting; keep the error visible.
  if (!awaiting) return error ? <ErrorAlert text={error} /> : null
  const at = project.identityVerificationRequestedAt ?? requestedAt

  async function request() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      const response = await projectsApi.requestIdentityVerification(project.id)
      const time = response.data?.identityVerificationRequestedAt
      if (response.success && time) {
        setRequestedAt(time)
        onUpdated(response.data ?? undefined)
      } else {
        setError(identityErrorText(undefined, t))
      }
    } catch (err) {
      const code = axios.isAxiosError<{ code?: string }>(err) ? err.response?.data?.code : undefined
      setError(identityErrorText(code, t))
      if (code === 'INVALID_STEP' || code === 'PROJECT_NOT_ACTIVE') onUpdated()
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  if (at) {
    return (
      <div
        role="status"
        className="mb-4 rounded-lg border border-(--app-border) bg-(--app-bg) px-4 py-3 text-sm font-semibold text-(--app-ink)"
      >
        {t('contractView.identity.requestedAt', { time: formatRequestTime(at) })}
      </div>
    )
  }

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={request}
        disabled={busy}
        aria-busy={busy}
        className="cursor-pointer rounded-lg bg-(--blue-600) px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--blue-600) disabled:cursor-default disabled:opacity-60"
      >
        {busy ? t('contractView.identity.submitting') : t('contractView.identity.button')}
      </button>
      <p className="m-0 mt-2 text-[12.5px] text-(--app-ink2)">
        {t('contractView.identity.helper')}
      </p>
      {error && <ErrorAlert text={error} />}
    </div>
  )
}

function ErrorAlert({ text }: { text: string }) {
  return (
    <div role="alert" className="mb-4 mt-2 text-[12.5px] text-red-600">
      {text}
    </div>
  )
}
