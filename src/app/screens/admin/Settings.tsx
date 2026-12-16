import { useUserProfile } from '../../../auth/UserProfileContext'
import { NotificationPreferences } from '../../../components/settings/NotificationPreferences'
import type { TFn } from '../../../data/i18n'

export function ScreenAdminSettings({ t }: { t: TFn }) {
  const { profile } = useUserProfile()
  return (
    <div className="rsp-page-sm">
      <NotificationPreferences t={t} email={profile?.email ?? ''} admin />
    </div>
  )
}
