import type { TFn } from '../../data/i18n'
import { Card, Skeleton, SkeletonBlock } from '../ui'

/** Loading placeholder shaped like the dashboard (header, featured card, side cards). */
export function DashboardSkeleton({ t }: { t: TFn }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex flex-col gap-3">
        <Skeleton width={160} />
        <Skeleton width={320} height={32} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-6">
          <Card padded>
            <SkeletonBlock lines={5} label={t('common.loading')} />
          </Card>
          <Card padded>
            <SkeletonBlock lines={4} label={t('common.loading')} />
          </Card>
        </div>
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <Card padded>
            <SkeletonBlock lines={3} label={t('common.loading')} />
          </Card>
          <Card padded>
            <SkeletonBlock lines={4} label={t('common.loading')} />
          </Card>
        </div>
      </div>
    </div>
  )
}
