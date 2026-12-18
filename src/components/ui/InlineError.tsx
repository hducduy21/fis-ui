/** Inline load failure with a retry action (US-91); replaces blank areas when a request fails. */
export function InlineError({
  message,
  retryLabel,
  onRetry,
}: {
  message: string
  retryLabel: string
  onRetry: () => void
}) {
  return (
    <div role="alert" className="v2-empty">
      <span className="text-v2-ink2">{message}</span>
      <button type="button" className="v2-btn v2-btn-secondary" onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  )
}
