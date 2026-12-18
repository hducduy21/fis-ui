import { changeRequestsApi } from '../../api/changeRequests'
import { isAwaitingAppendix } from '../../data/changeRequestActions'
import { Card } from '../shared'
import { primaryButton, secondaryButton } from './ActionDialog'
import { useCrAction } from './useCrAction'
import type { CrActionProps } from './useCrAction'

/** While the appendix is not generated: a waiting state for the owner, a retry for admins (US-27). */
export function AppendixGeneration(
  props: CrActionProps & { admin: boolean; onRefresh: () => void },
) {
  const { cr, t, reloading, admin, onRefresh } = props
  const { busy, run } = useCrAction(props)

  if (!isAwaitingAppendix(cr)) return null
  // Generation runs right after the confirmation commits: a CR still at CONFIRM_CONTRACT_GENERATING means it failed.
  const failed = !admin && cr.step === 'CONFIRM_CONTRACT_GENERATING'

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
