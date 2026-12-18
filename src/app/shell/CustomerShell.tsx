import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { V2Root } from '../../components/ui'
import { ChatWidget } from '../../components/ChatWidget'
import { useAuth } from '../../auth/AuthContext'
import { useUserProfile } from '../../auth/UserProfileContext'
import { useAvatar } from '../../hooks/useAvatar'
import type { AppLang, TFn } from '../../data/i18n'
import { CustomerRail } from './CustomerRail'
import { CustomerHeader } from './CustomerHeader'

/** UI v2 layout of the customer app (`/app/*`): left rail (top bar <= 820px), header, content. */
export function CustomerShell({
  t,
  title,
  breadcrumbs,
  unread,
  onNotificationsChange,
  onSignOut,
  lang,
  setLang,
  dark,
  setDark,
  children,
}: {
  t: TFn
  title: string
  breadcrumbs?: string[]
  unread: number
  onNotificationsChange: () => void
  onSignOut: () => void
  lang?: AppLang
  setLang?: (l: AppLang) => void
  dark?: boolean
  setDark?: (d: boolean) => void
  children: ReactNode
}) {
  const navigate = useNavigate()
  const { session } = useAuth()
  const { profile } = useUserProfile()
  const { src } = useAvatar(profile?.id, profile?.avatarUrl)

  return (
    <V2Root dark={dark} className="flex min-h-screen max-[820px]:flex-col">
      <CustomerRail
        t={t}
        unread={unread}
        userName={session?.fullName ?? ''}
        avatarSrc={src}
        onNewProject={() => navigate('/app/projects/new')}
        onSignOut={onSignOut}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <CustomerHeader
          t={t}
          title={title}
          breadcrumbs={breadcrumbs}
          unread={unread}
          onNotificationsChange={onNotificationsChange}
          lang={lang}
          setLang={setLang}
          dark={dark}
          setDark={setDark}
        />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
      <ChatWidget embedded />
    </V2Root>
  )
}
