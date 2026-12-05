import type { TFn } from '../data/i18n'
import { Button } from './shared'

export function LoadError({
  t,
  message,
  onRetry,
}: {
  t: TFn
  message: string
  onRetry: () => void
}) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 p-6 text-center text-sm">
      <span className="text-(--app-ink2)">{message}</span>
      <Button size="sm" kind="secondary" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    </div>
  )
}
