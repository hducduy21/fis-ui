import { badgeText } from '../../data/notificationBadge'

export function UnreadBadge({ count, label }: { count: number; label: string }) {
  const text = badgeText(count)
  if (!text) return null
  return (
    <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--accent-rose) px-[5px] text-[11px] font-bold text-white">
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
