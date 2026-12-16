import { useNavigate } from 'react-router-dom'
import { NotificationCenter } from '../../components/notifications/NotificationCenter'
import type { TFn } from '../../data/i18n'
import { notificationTarget } from '../../data/notificationTarget'

export function ScreenNotifications({ t, onMarkRead }: { t: TFn; onMarkRead?: () => void }) {
  const navigate = useNavigate()
  return (
    <NotificationCenter
      t={t}
      hasTarget={(n) => notificationTarget(n, 'app') !== null}
      onOpen={(n) => {
        const to = notificationTarget(n, 'app')
        if (to) navigate(to)
      }}
      onChange={onMarkRead}
    />
  )
}
