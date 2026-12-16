import { useNavigate } from 'react-router-dom'
import { NotificationCenter } from '../../components/notifications/NotificationCenter'
import type { TFn } from '../../data/i18n'

export function ScreenNotifications({ t, onMarkRead }: { t: TFn; onMarkRead?: () => void }) {
  const navigate = useNavigate()
  return (
    <NotificationCenter
      t={t}
      hasTarget={(n) => !!n.projectId}
      onOpen={(n) => {
        if (n.projectId) navigate(`/app/projects/${n.projectId}`)
      }}
      onChange={onMarkRead}
    />
  )
}
