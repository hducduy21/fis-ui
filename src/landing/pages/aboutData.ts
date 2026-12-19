import type { Lang } from '../../data/copy'

export interface TimelineEntry {
  year: string
  title: Record<Lang, string>
  description?: Record<Lang, string>
}

/** Add an entry here and it renders (sorted by year ascending) with no component change. */
export const TIMELINE: TimelineEntry[] = [
  { year: '2027', title: { vi: 'Chúng tôi bắt đầu tại đây', en: 'We started here' } },
]

export function sortedTimeline(entries: TimelineEntry[]): TimelineEntry[] {
  return [...entries].sort((a, b) => a.year.localeCompare(b.year, undefined, { numeric: true }))
}
