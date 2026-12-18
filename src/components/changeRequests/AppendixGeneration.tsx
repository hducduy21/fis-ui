import { changeRequestsApi } from '../../api/changeRequests'
import { isAwaitingAppendix } from '../../data/changeRequestActions'
import { Card } from '../shared'
import { Button as V2Button, Card as V2Card } from '../ui'
import { primaryButton, secondaryButton } from './ActionDialog'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

/** While the appendix is not generated: a waiting state for the owner, a retry for admins (US-27). */
export function AppendixGeneration(
  props: CrActionProps & { admin: boolean; onRefresh: () => void; v2?: boolean },
) {
  const { cr, t, reloading, admin, onRefresh, v2 } = props
  const { busy, run } = useCrAction(props)

  if (!isAwaitingAppendix(cr)) return null
  // Generation runs right after the confirmation commits: a CR still at CONFIRM_CONTRACT_GENERATING means it failed.
  const failed = !admin && cr.step === 'CONFIRM_CONTRACT_GENERATING'

  if (v2) {
    return (
      <V2Card padded>
        <div role="status">
          <h2 className="m-0 text-xl font-bold tracking-[-0.02em]">
            {t(failed ? 'cr.appendix.failedTitle' : 'cr.appendix.generating')}
          </h2>
          <p className="mt-1.5 mb-4 text-v2-ink2">
            {t(failed ? 'cr.appendix.failedOwner' : 'cr.appendix.generatingOwner')}
          </p>
        </div>
        <V2Button variant="secondary" disabled={reloading} onClick={onRefresh}>
          {t('cr.appendix.refresh')}
        </V2Button>
      </V2Card>
    )
  }

  return (
    <Card pad={20}>
      <div role="status">
        <h2 className="mt-0 mb-1 text-sm font-semibold text-(--app-ink)">
          {t(failed ? 'cr.appendix.failedTitle' : 'cr.appendix.generating')}
        </h2>
        <p className="mt-0 mb-3 text-[13px] text-(--app-ink2)">
          {t(
            admin
              ? 'cr.appendix.generatingAdmin'
              : failed
                ? 'cr.appendix.failedOwner'
                : 'cr.appendix.generatingOwner',
          )}
        </p>
      </div>
      {admin ? (
        <button
          type="button"
          className={primaryButton}
          disabled={busy || reloading}
          aria-busy={busy}
          onClick={() => void run(() => changeRequestsApi.generateAppendix(cr.id))}
        >
          {busy ? t('cr.actions.working') : t('cr.appendix.retry')}
        </button>
      ) : (
        <button type="button" className={secondaryButton} disabled={reloading} onClick={onRefresh}>
          {t('cr.appendix.refresh')}
        </button>
      )}
    </Card>
  )
}
