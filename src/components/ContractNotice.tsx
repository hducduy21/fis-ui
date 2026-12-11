import type { ProjectDetailResponse } from '../api/types'
import type { TFn } from '../data/i18n'
import { contractNoticeStep } from '../data/projectStep'

/** Tells the customer where the contract stands. Signing itself is a separate screen (US-21). */
export function ContractNotice({ project, t }: { project: ProjectDetailResponse; t: TFn }) {
  const step = contractNoticeStep(project)
  if (!step) return null

  return (
    <div
      role="status"
      className="mt-4 rounded-lg border border-(--app-border) bg-(--app-bg) px-4 py-3 text-sm font-semibold text-(--app-ink)"
    >
      {t(`detail.contractNotice.${step}`)}
    </div>
  )
}
