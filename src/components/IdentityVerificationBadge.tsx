import type { ProjectDetailResponse } from '../api/types'
import type { TFn } from '../data/i18n'
import { formatRequestTime, isAwaitingIdentityVerification } from '../data/identityVerification'

/** Admin read-only badge: has the owner requested identity verification? */
export function IdentityVerificationBadge({
  project,
  t,
}: {
  project: ProjectDetailResponse
  t: TFn
}) {
  if (!isAwaitingIdentityVerification(project)) return null
  const at = project.identityVerificationRequestedAt
  return (
    <div
      role="status"
      className={`self-start rounded-full border px-3 py-1 text-[12.5px] font-semibold ${
        at ? 'border-emerald-600 text-emerald-700' : 'border-(--app-border) text-(--app-ink2)'
      }`}
    >
      {at
        ? t('contractView.identity.badgeRequested', { time: formatRequestTime(at) })
        : t('contractView.identity.badgeNotRequested')}
    </div>
  )
}
