/**
 * A row that navigates unmounts the list before its mark-read request fails, so the failure is
 * announced to the shell (`MarkReadNotice`) instead of the list's inline message.
 */
export const MARK_READ_FAILED_EVENT = 'notif:mark-read-failed'

export function reportMarkReadFailure(): void {
  window.dispatchEvent(new Event(MARK_READ_FAILED_EVENT))
}
