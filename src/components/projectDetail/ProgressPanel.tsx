import type { TFn } from '../../data/i18n'
import { Card } from '../shared'

/** Placeholder until the progress board (US-63). */
export function ProgressPanel({ t }: { t: TFn }) {
  return (
    <Card pad={24}>
      <p className="m-0 text-center text-[13px] text-(--app-ink3)">
        {t('projectTabs.progressEmpty')}
      </p>
    </Card>
  )
}
