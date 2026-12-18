import type { JSX } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { TFn } from '../../data/i18n'
import { badgeText } from '../../data/notificationBadge'
import { Avatar } from '../../components/ui'
import { OrivoMark, Ico } from '../../components/shared'
import { NAV_PATHS, ORDER, activeNavKey } from './navConfig'
import type { NavKey } from './navConfig'

const ICONS: Record<NavKey, JSX.Element> = {
  dashboard: <Ico.home />,
  projects: <Ico.folder />,
  payments: <Ico.card />,
  notifications: <Ico.bell />,
  settings: <Ico.cog />,
}

const RAIL_ITEM =
  'flex w-[84px] flex-none flex-col items-center gap-[5px] rounded-v2-sm text-center text-[12px] font-medium no-underline compact:w-[66px] compact:text-[11px]'

export function CustomerRail({
  t,
  unread,
  userName,
  avatarSrc,
  onNewProject,
  onSignOut,
}: {
  t: TFn
  unread: number
  userName: string
  avatarSrc: string | null
  onNewProject: () => void
  onSignOut: () => void
}) {
  const { pathname } = useLocation()
  const active = activeNavKey(pathname)
  const badge = badgeText(unread)

  return (
    <aside className="flex w-[96px] flex-none flex-col items-center border-r border-v2-line bg-v2-surface pb-6 compact:w-full compact:flex-row compact:flex-wrap compact:gap-x-3 compact:gap-y-1 compact:border-r-0 compact:border-b compact:px-4 compact:pb-3 compact:pt-1 min-[821px]:sticky min-[821px]:top-0 min-[821px]:h-screen">
      <div className="mt-4 flex flex-col items-center gap-3 compact:mt-0 compact:flex-row">
        <Link to="/app/dashboard" aria-label="Orivo" className="flex min-h-11 min-w-11 items-center justify-center rounded-v2-sm">
          <OrivoMark size={40} />
        </Link>
        <button
          type="button"
          onClick={onNewProject}
          className="flex min-h-11 w-[84px] cursor-pointer flex-col items-center gap-[5px] border-0 bg-transparent p-0 text-[12px] font-semibold text-v2-ink compact:w-auto compact:flex-row compact:gap-2 compact:text-[11px]"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-v2-solid text-(--v2-onsolid) compact:size-10">
            <Ico.plus />
          </span>
          {t('nav.newProject')}
        </button>
      </div>

      <nav
        aria-label={t('shell.mainNav')}
        className="mt-6 flex flex-col items-center gap-1 compact:order-3 compact:mt-0 compact:w-full compact:flex-[1_1_100%] compact:flex-row compact:justify-between compact:overflow-x-auto compact:pt-1.5"
      >
        {ORDER.map((key) => {
          const on = active === key
          const label = t(`nav.${key}`)
          return (
            <Link
              key={key}
              to={NAV_PATHS[key]}
              aria-current={on ? 'page' : undefined}
              className={`${RAIL_ITEM} min-h-[44px] ${on ? 'font-semibold text-v2-blueink' : 'text-v2-ink2'}`}
            >
              <span
                className={`relative flex h-9 w-12 items-center justify-center rounded-v2-md text-[18px] ${
                  on ? 'bg-v2-blue-solid text-white' : 'hover:bg-v2-fill'
                }`}
              >
                {ICONS[key]}
                {key === 'notifications' && badge && (
                  <span
                    data-testid="rail-unread-badge"
                    className="absolute -top-1 left-7 rounded-full border-2 border-v2-surface bg-v2-solid px-[5px] py-1 text-[10px] leading-none font-bold text-(--v2-onsolid)"
                  >
                    <span aria-hidden="true">{badge}</span>
                    <span className="sr-only">{t('notif.unread', { n: unread })}</span>
                  </span>
                )}
              </span>
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-2 compact:mt-0 compact:ml-auto compact:flex-row">
        <Link to="/app/settings" aria-label={t('shell.account')} className="flex min-h-11 min-w-11 items-center justify-center rounded-full">
          <Avatar name={userName || '?'} src={avatarSrc} size={40} />
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          title={t('set.sign_out')}
          aria-label={t('set.sign_out')}
          className="flex size-11 cursor-pointer items-center justify-center rounded-v2-sm border border-v2-line bg-transparent text-[16px] text-v2-ink2 hover:bg-v2-fill"
        >
          <Ico.signOut />
        </button>
      </div>
    </aside>
  )
}
