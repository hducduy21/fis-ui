import type { CSSProperties } from 'react'

export function Skeleton({
  width = '100%',
  height = 14,
  style,
}: {
  width?: number | string
  height?: number | string
  style?: CSSProperties
}) {
  return <span className="v2-skeleton" aria-hidden="true" style={{ width, height, ...style }} />
}

/** Loading region announced once to assistive tech. */
export function SkeletonBlock({ lines = 3, label }: { lines?: number; label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
    >
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '60%' : '100%'} />
      ))}
    </div>
  )
}
