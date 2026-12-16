import { NotificationCenter } from '../../components/notifications/NotificationCenter'
import type { TFn } from '../../data/i18n'

export function ScreenNotifications({ t, onMarkRead }: { t: TFn; onMarkRead?: () => void }) {
  return <NotificationCenter t={t} area="app" onChange={onMarkRead} />
}
