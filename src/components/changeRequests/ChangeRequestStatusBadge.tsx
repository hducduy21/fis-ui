import type { ChangeRequestSummary } from '../../api/types'
import { CR_STATUS_COLOR } from '../../data/changeRequest'
import type { TFn } from '../../data/i18n'
import { addsToStageLabel, stageFromStep, stepLabel } from '../../data/projectStep'

/** Status pill plus the stage (and step, while the CR is active and it says more) of a Change Request. */
export function ChangeRequestStatusBadge({
  cr,
  t,
}: {
  cr: Pick<ChangeRequestSummary, 'status' | 'step'>
  t: TFn
}) {
  const color = CR_STATUS_COLOR[cr.status]
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-[12px]">
      <span
        className="rounded-full px-2 py-0.5 font-semibold"
        style={{ color, background: `color-mix(in oklab, ${color} 12%, transparent)` }}
      >
        {t(`cr.status.${cr.status}`)}
      </span>
      <span className="text-(--app-ink2)">
        {t(`stage.${stageFromStep(cr.step).toLowerCase()}`)}
        {cr.status === 'ACTIVE' && addsToStageLabel(cr.step) ? ` · ${stepLabel(cr.step, t)}` : ''}
      </span>
    </span>
  )
}
