import type { TFn } from '../data/i18n'
import { Button } from './shared'
import { InlineError, useIsV2 } from './ui'

export function LoadError({
  t,
  message,
  onRetry,
}: {
  t: TFn
  message: string
  onRetry: () => void
}) {
  // Inside the v2 customer shell use the v2 inline error; admin keeps the old look.
  if (useIsV2()) return <InlineError message={message} retryLabel={t('common.retry')} onRetry={onRetry} />
  return (
    <div role="alert" className="flex flex-col items-center gap-3 p-6 text-center text-sm">
      <span className="text-(--app-ink2)">{message}</span>
      <Button size="sm" kind="secondary" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    </div>
  )
}
