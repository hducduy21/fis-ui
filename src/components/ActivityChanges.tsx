import type { ActivityChange } from '../api/types'
import type { TFn } from '../data/i18n'
import { formatVND } from '../data/utils'

/** Returns the translation, or null when the key is missing (makeT echoes the path back). */
function tryT(t: TFn, path: string): string | null {
  const v = t(path)
  return v === path ? null : v
}

/** `priceConfirmationStatus` → `Price confirmation status` */
function humanize(field: string): string {
  const s = field.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function formatValue(field: string, value: string | null, t: TFn): string {
  if (value == null || value === '') return t('activity.empty')
  if (field === 'price' && !Number.isNaN(Number(value))) return formatVND(Number(value))
  if (field === 'priceConfirmationStatus') return tryT(t, `admin.projectDetail.priceStatuses.${value}`) ?? value
  if (field === 'status') return tryT(t, `admin.projectDetail.statuses.${value}`) ?? value
  if (field === 'stage') return tryT(t, `stage.${value.toLowerCase().replace(/_/g, '')}`) ?? value
  return value
}

export function ActivityChanges({ changes, t }: { changes?: ActivityChange[] | null; t: TFn }) {
  if (!changes?.length) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6, padding: '8px 10px', borderRadius: 8, background: 'var(--ink-50)', border: '1px solid var(--app-border)' }}>
      {changes.map((c, i) => (
        <div key={`${c.field}-${i}`} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 6, fontSize: 12.5, lineHeight: 1.4 }}>
          <span style={{ fontWeight: 600, color: 'var(--app-ink2)' }}>{tryT(t, `activity.fields.${c.field}`) ?? humanize(c.field)}:</span>
          {c.oldValue != null && (
            <>
              <span style={{ color: 'var(--app-ink3)', textDecoration: 'line-through' }}>{formatValue(c.field, c.oldValue, t)}</span>
              <span style={{ color: 'var(--app-ink3)' }}>→</span>
            </>
          )}
          <span style={{ color: 'var(--app-ink)', fontWeight: 500 }}>{formatValue(c.field, c.newValue, t)}</span>
        </div>
      ))}
    </div>
  )
}
