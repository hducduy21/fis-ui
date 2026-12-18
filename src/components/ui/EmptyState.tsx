import type { ReactNode } from 'react'

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="v2-empty">
      <strong style={{ color: 'var(--v2-ink)', fontSize: 16 }}>{title}</strong>
      {description && <span>{description}</span>}
      {action}
    </div>
  )
}
