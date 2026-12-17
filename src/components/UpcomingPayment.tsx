import type { ProjectSummaryResponse } from '../api/types'
import type { TFn } from '../data/i18n'
import { outstandingBalance } from '../data/outstandingBalance'
import { formatDate } from '../data/utils'
import { formatMoney } from '../data/money'

export function UpcomingPayment({ projects, t }: { projects: ProjectSummaryResponse[]; t: TFn }) {
  const balance = outstandingBalance(projects)

  if (balance.kind !== 'due') {
    return (
      <div className="py-3 text-center text-sm text-[var(--app-ink2)]">
        {t(balance.kind === 'allPaid' ? 'common.allPaid' : 'pay.noUpcoming')}
      </div>
    )
  }

  return (
    <>
      <div className="mb-1.5 text-xs font-medium text-[var(--app-ink2)]">
        {t('dash.finalBalance', { p: balance.project.name })}
      </div>
      <div className="orivo-display text-[32px] font-bold leading-none tracking-tight text-[var(--app-ink)]">
        {formatMoney(balance.amount, balance.project.currency)}
      </div>
      <div className="mt-2 text-xs text-[var(--app-ink2)]">
        {t('dash.dueAfterAcceptance', { d: formatDate(balance.project.dueDate) })}
      </div>
    </>
  )
}
