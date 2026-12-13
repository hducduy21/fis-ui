import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseServerDate } from './serverDate'
import { relativeTime } from './utils'

const UTC = Date.UTC(2026, 11, 3, 13, 48, 50, 818)

describe('parseServerDate', () => {
  afterEach(() => vi.useRealTimers())

  it.each([
    '2026-12-03T13:48:50.818826',
    '2026-12-03T13:48:50.818826Z',
    '2026-12-03T20:48:50.818+07:00',
    '2026-12-03T13:48:50.818+00:00',
  ])('reads %s as the same instant', (iso) => {
    expect(parseServerDate(iso).getTime()).toBe(UTC)
  })

  it('keeps date-only values unchanged', () => {
    expect(parseServerDate('2026-12-03').getTime()).toBe(Date.UTC(2026, 11, 3))
  })

  it.each(['2026-12-03T13:48:50', '2026-12-03T20:48:50+07:00'])(
    'shows a new item as just now (%s)',
    (iso) => {
      vi.useFakeTimers()
      vi.setSystemTime(Date.UTC(2026, 11, 3, 13, 49, 0))
      expect(relativeTime(iso)).toBe('Just now')
    },
  )
})
