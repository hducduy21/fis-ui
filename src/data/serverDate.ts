/** `yyyy-MM-ddTHH:mm[:ss[.fraction]]` with no `Z` or `±hh:mm`. */
const NO_OFFSET = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?)\d*$/

/**
 * Parses a server timestamp. A `LocalDateTime` without offset is UTC (the backend runs in UTC,
 * BUG-017/BUG-032), not the browser's zone. Values with an offset and date-only values
 * (`yyyy-MM-dd`) are parsed as they are.
 */
export function parseServerDate(iso: string): Date {
  const local = NO_OFFSET.exec(iso)
  return new Date(local ? `${local[1]}Z` : iso)
}
