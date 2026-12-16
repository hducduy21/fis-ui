import { useRef, useState } from 'react'
import axios from 'axios'
import { adminApi } from '../api/admin'
import type { ProjectDetailResponse } from '../api/types'
import type { TFn } from '../data/i18n'
import {
  formatVerifiedTime,
  identityErrorText,
  isAwaitingIdentityVerification,
} from '../data/identityVerification'

interface Props {
  project: ProjectDetailResponse
  t: TFn
  /** Called with the refreshed project from the response, or with nothing after a failure that may mean a stale step. */
  onUpdated: (project?: ProjectDetailResponse) => void
}

/** Admin block (US-22): confirm that the customer's identity was verified outside the system. */
export function VerifyIdentityBlock({ project, t, onUpdated }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inFlight = useRef(false)

  const awaiting = isAwaitingIdentityVerification(project)
  // BUG-075 lesson: after a stale-page failure the refetched project is no longer awaiting; keep the error visible.
  const verifiedAt = project.identityVerifiedAt
  // BUG-084: after FIS signs the step moves on, but the verification time stays visible as an audit trail.
  if (!awaiting) {
    if (error) return <ErrorAlert text={error} />
    return verifiedAt ? <VerifiedBadge time={verifiedAt} t={t} /> : null
  }

  async function verify() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    try {
      const response = await adminApi.verifyIdentity(project.id)
      if (response.success && response.data?.identityVerifiedAt) onUpdated(response.data)
      else setError(identityErrorText(undefined, t))
    } catch (err) {
      const code = axios.isAxiosError<{ code?: string }>(err) ? err.response?.data?.code : undefined
      setError(identityErrorText(code, t))
      if (code === 'INVALID_STEP' || code === 'PROJECT_NOT_ACTIVE') onUpdated()
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  if (verifiedAt) return <VerifiedBadge time={verifiedAt} t={t} />

  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-[12.5px] text-(--app-ink2)">{t('contractView.identity.helper')}</p>
      <button
        type="button"
        onClick={() => void verify()}
        disabled={busy}
        aria-busy={busy}
        className="cursor-pointer self-start rounded-[7px] border-0 bg-(--blue-600) px-3 py-2 text-[13px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--blue-600) disabled:cursor-default disabled:opacity-60"
      >
        {busy ? t('contractView.identity.submitting') : t('contractView.identity.button')}
      </button>
      {error && <ErrorAlert text={error} />}
    </div>
  )
}

function ErrorAlert({ text }: { text: string }) {
  return (
    <div role="alert" className="text-[12.5px] text-red-600">
      {text}
    </div>
  )
}

function VerifiedBadge({ time, t }: { time: string; t: TFn }) {
  return (
    <div
      role="status"
      className="self-start rounded-full border border-emerald-600 px-3 py-1 text-[12.5px] font-semibold text-emerald-700"
    >
      {t('contractView.identity.verifiedAt', { time: formatVerifiedTime(time) })}
    </div>
  )
}
