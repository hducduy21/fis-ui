import { useSearchParams } from 'react-router-dom'
import { useUserProfile } from '../../auth/UserProfileContext'
import { CustomerNotificationPreferences } from '../../components/settings/CustomerNotificationPreferences'
import { PasswordSection } from '../../components/settings/PasswordSection'
import { ProfileSection } from '../../components/settings/ProfileSection'
import { Tabs } from '../../components/ui'
import type { TFn } from '../../data/i18n'

type Tab = 'profile' | 'security' | 'notifications'

/** Customer settings (UI v2, US-84). The 2FA row (G8) is intentionally not rendered. */
export function ScreenSettings({ t }: { t: TFn }) {
  // The tab lives in the URL: emails link to `/app/settings?tab=notifications`.
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab: Tab = tabParam === 'security' || tabParam === 'notifications' ? tabParam : 'profile'
  const { profile } = useUserProfile()

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-6">
      <Tabs
        label={t('set.title')}
        idPrefix="settings"
        value={tab}
        onChange={(id) => setSearchParams(id === 'profile' ? {} : { tab: id }, { replace: true })}
        items={[
          { id: 'profile', label: t('set.tab_profile') },
          { id: 'security', label: t('set.tab_security') },
          { id: 'notifications', label: t('set.tab_notif') },
        ]}
      />
      <div role="tabpanel" id={`settings-panel-${tab}`} aria-labelledby={`settings-${tab}`}>
        {tab === 'profile' && <ProfileSection t={t} />}
        {tab === 'security' && <PasswordSection t={t} />}
        {tab === 'notifications' && (
          <CustomerNotificationPreferences t={t} email={profile?.email ?? ''} />
        )}
      </div>
    </div>
  )
}
