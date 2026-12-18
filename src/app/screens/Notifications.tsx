import { CustomerNotificationCenter } from '../../components/notifications/CustomerNotificationCenter'
import type { TFn } from '../../data/i18n'

export function ScreenNotifications({ t, onMarkRead }: { t: TFn; onMarkRead?: () => void }) {
  return <CustomerNotificationCenter t={t} onChange={onMarkRead} />
}
