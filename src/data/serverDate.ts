/** `yyyy-MM-ddTHH:mm[:ss[.fraction]]` with no `Z` or `±hh:mm`. */
const NO_OFFSET = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?)\d*$/

/**
 * Parses a server timestamp. A `LocalDateTime` without offset is UTC (the backend runs in UTC,
 * BUG-017/BUG-032), not the browser's zone. Values with an offset are parsed as they are.
 * Not for date-only values (`yyyy-MM-dd`): use `parseCalendarDate`.
 */
export function parseServerDate(iso: string): Date {
  const local = NO_OFFSET.exec(iso)
  return new Date(local ? `${local[1]}Z` : iso)
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * A date-only value (`dueDate`, `signDate`) is a calendar day, not an instant: it becomes local
 * midnight of that day, so it shows the same day in every browser zone. `null` for anything else.
 */
export function parseCalendarDate(value: string): Date | null {
  const parts = DATE_ONLY.exec(value)
  return parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : null
}

/** Vietnam has no daylight saving time. */
const BUSINESS_UTC_OFFSET_MS = 7 * 60 * 60 * 1000

/** Today in the business zone (Asia/Ho_Chi_Minh) as `yyyy-MM-dd`, comparable with date-only values. */
export function businessToday(now: number = Date.now()): string {
  return new Date(now + BUSINESS_UTC_OFFSET_MS).toISOString().slice(0, 10)
}
