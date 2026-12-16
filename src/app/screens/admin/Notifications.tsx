import { NotificationCenter } from '../../../components/notifications/NotificationCenter'
import type { TFn } from '../../../data/i18n'

export function ScreenAdminNotifications({ t, onMarkRead }: { t: TFn; onMarkRead?: () => void }) {
  return <NotificationCenter t={t} area="admin" onChange={onMarkRead} />
}
