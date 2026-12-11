import type { ReactNode, JSX } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { FisLockup, Avatar, Ico, LangSwitch } from '../components/shared'
import { useAuth } from '../auth/AuthContext'
import { useUserProfile } from '../auth/UserProfileContext'
import { useAvatar } from '../hooks/useAvatar'
import type { TFn } from '../data/i18n'
import type { AppLang } from '../data/i18n'

type NavKey = 'dashboard' | 'projects' | 'payments' | 'notifications' | 'settings'

const NAV_PATHS: Record<NavKey, string> = {
  dashboard: '/app/dashboard',
  projects: '/app/projects',
  payments: '/app/payments',
  notifications: '/app/notifications',
  settings: '/app/settings',
}

export function Sidebar({
  dark, unread, t, onLogout, mobileOpen, onClose,
}: {
  dark: boolean
  unread: number; t: TFn
  onLogout: () => void
  mobileOpen?: boolean
  onClose?: () => void
}) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { session } = useAuth()
  const { profile } = useUserProfile()
  const { src: avatarSrc } = useAvatar(profile?.id, profile?.avatarUrl)

  const displayName = session?.fullName ?? ''
  const displayEmail = session?.email ?? ''
  const avatarHue = profile?.avatarHue ?? 240
  const orgName = profile?.companyName ?? profile?.displayTitle ?? ''

  const isActive = (key: NavKey) => {
    if (key === 'projects') return pathname.startsWith('/app/projects')
    return pathname === NAV_PATHS[key]
  }

  const items: { key: NavKey; labelKey: string; icon: JSX.Element; badge?: string; count?: number }[] = [
    { key: 'dashboard', labelKey: 'nav.dashboard', icon: <Ico.home /> },
    { key: 'projects', labelKey: 'nav.projects', icon: <Ico.folder /> },
    { key: 'payments', labelKey: 'nav.payments', icon: <Ico.card /> },
    { key: 'notifications', labelKey: 'nav.notifications', icon: <Ico.bell />, count: unread },
    { key: 'settings', labelKey: 'nav.settings', icon: <Ico.cog /> },
  ]

  return (
    <aside
      className={`app-sidebar${mobileOpen ? ' sidebar-open' : ''}`}
      style={{
        width: 'var(--app-sidebar-w)', height: '100vh',
        background: dark ? 'rgba(255,255,255,.02)' : '#fff',
        borderRight: '1px solid var(--app-border)',
        display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, flexShrink: 0,
      }}
    >
      {/* Mobile close button */}
      <button
        className="rsp-hamburger"
        onClick={onClose}
        aria-label="Close menu"
        style={{
          position: 'absolute', top: 14, right: 14,
          width: 32, height: 32, borderRadius: 8,
          background: 'transparent', border: '1px solid var(--app-border)',
          color: 'var(--app-ink)', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, zIndex: 1,
        }}
      >✕</button>

      {/* Brand */}
      <div style={{ height: 'var(--app-topbar-h)', display: 'flex', alignItems: 'center', flexDirection: 'column', justifyContent: 'center', gap: 2, padding: '0 20px', borderBottom: '1px solid var(--app-border)' }}>
        <FisLockup dark={dark} height={28} />
        {orgName && <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{orgName}</div>}
      </div>

      {/* New project */}
      <div style={{ padding: '16px 16px 8px' }}>
        <button onClick={() => navigate('/app/projects/new')} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
          background: 'linear-gradient(180deg, #2E5CFF, #0B5FFF)', color: '#fff', border: 'none', borderRadius: 10,
          fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer', letterSpacing: '-0.01em',
          boxShadow: '0 4px 12px rgba(11,95,255,.3), 0 1px 0 rgba(255,255,255,.2) inset',
        }}>
          <Ico.plus /> {t('nav.newProject')}
        </button>
      </div>

      {/* Nav */}
      <nav style={{ padding: '8px 12px', flex: 1 }}>
        {items.map((it) => {
          const active = isActive(it.key)
          return (
            <button key={it.key} onClick={() => navigate(NAV_PATHS[it.key])} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 12,
              padding: '9px 12px', marginBottom: 2,
              background: active ? (dark ? 'rgba(11,95,255,.18)' : 'var(--blue-50)') : 'transparent',
              color: active ? (dark ? '#8AA8FF' : 'var(--blue-700)') : 'var(--app-ink)',
              border: 'none', borderRadius: 8,
              fontFamily: 'inherit', fontSize: 14, fontWeight: active ? 600 : 500,
              cursor: 'pointer', textAlign: 'left', letterSpacing: '-0.005em',
            }}>
              <span style={{ fontSize: 18, display: 'inline-flex', opacity: active ? 1 : 0.7 }}>{it.icon}</span>
              <span style={{ flex: 1 }}>{t(it.labelKey)}</span>
              {it.badge && (
                <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', background: 'var(--blue-600)', color: '#fff', borderRadius: 4, letterSpacing: '.04em' }}>{it.badge}</span>
              )}
              {(it.count ?? 0) > 0 && (
                <span style={{ fontSize: 11, fontWeight: 700, minWidth: 18, height: 18, padding: '0 5px', background: 'var(--accent-rose)', color: '#fff', borderRadius: 9, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{it.count}</span>
              )}
            </button>
          )
        })}
      </nav>

      {/* User card */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid var(--app-border)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <button onClick={() => navigate('/app/settings')} style={{
          flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 10,
          padding: 8, background: 'transparent', border: 'none',
          borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', color: 'var(--app-ink)',
        }}>
          <Avatar name={displayName} size={32} hue={avatarHue} src={avatarSrc} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</div>
            <div style={{ fontSize: 11.5, color: 'var(--app-ink2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayEmail}</div>
          </div>
        </button>
        <button
          onClick={onLogout}
          title={t('set.sign_out')}
          style={{
            flexShrink: 0, width: 32, height: 32, borderRadius: 8,
            background: 'transparent', border: '1px solid var(--app-border)',
            color: 'var(--app-ink3)', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
          }}
        >
          <Ico.signOut />
        </button>
      </div>
    </aside>
  )
}

export function Topbar({
  title, sub, breadcrumbs, actions, unread, onBell, searchPlaceholder, dark, lang, setLang, onMenuOpen,
}: {
  title: string; sub?: string; breadcrumbs?: string[]
  actions?: ReactNode; unread: number; onBell: () => void; searchPlaceholder?: string; dark?: boolean
  lang: AppLang; setLang: (l: AppLang) => void
  onMenuOpen?: () => void
}) {
  return (
    <header style={{
      height: 'var(--app-topbar-h)', display: 'flex', alignItems: 'center', gap: 16,
      padding: '0 28px', borderBottom: '1px solid var(--app-border)',
      background: dark ? 'rgba(10,14,26,.85)' : 'rgba(255,255,255,.7)',
      backdropFilter: 'blur(12px)',
      position: 'sticky', top: 0, zIndex: 10,
    }}>
      {/* Mobile hamburger */}
      <button
        className="rsp-hamburger"
        onClick={onMenuOpen}
        aria-label="Open menu"
        style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'transparent', border: `1px solid ${dark ? 'rgba(255,255,255,.12)' : 'var(--app-border)'}`,
          color: dark ? 'rgba(255,255,255,.7)' : 'var(--app-ink)',
          cursor: 'pointer', display: 'inline-flex', alignItems: 'center',
          justifyContent: 'center', flexShrink: 0, fontSize: 16,
        }}
      >
        <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        {breadcrumbs && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--app-ink2)', marginBottom: 2 }}>
            {breadcrumbs.map((b, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {i > 0 && <span style={{ opacity: .5 }}>/</span>}
                <span style={{ fontWeight: i === breadcrumbs.length - 1 ? 600 : 500, color: i === breadcrumbs.length - 1 ? 'var(--app-ink)' : 'var(--app-ink2)' }}>{b}</span>
              </span>
            ))}
          </div>
        )}
        <h1 style={{ margin: 0, fontSize: breadcrumbs ? 17 : 20, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--app-ink)' }}>{title}</h1>
        {sub && !breadcrumbs && <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginTop: 2 }}>{sub}</div>}
      </div>

      <div className="rsp-topbar-search" style={{ alignItems: 'center', gap: 8, padding: '7px 12px', background: dark ? 'rgba(255,255,255,.06)' : 'var(--ink-50)', border: `1px solid ${dark ? 'rgba(255,255,255,.1)' : 'var(--app-border)'}`, borderRadius: 8, width: 280, fontSize: 13, color: dark ? 'rgba(255,255,255,.45)' : 'var(--app-ink2)' }}>
        <Ico.search style={{ fontSize: 14 }} />
        <span style={{ flex: 1 }}>{searchPlaceholder ?? 'Search projects, files...'}</span>
        <span className="kbd" style={{ opacity: dark ? 0.5 : 1 }}>⌘K</span>
      </div>

      <LangSwitch lang={lang} setLang={setLang} dark={dark ?? false} />

      <button onClick={onBell} style={{ width: 36, height: 36, borderRadius: 8, background: 'transparent', border: `1px solid ${dark ? 'rgba(255,255,255,.12)' : 'var(--app-border)'}`, color: dark ? 'rgba(255,255,255,.7)' : 'var(--app-ink)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <Ico.bell style={{ fontSize: 16 }} />
        {unread > 0 && <span style={{ position: 'absolute', top: 6, right: 7, width: 8, height: 8, borderRadius: 4, background: 'var(--accent-rose)', boxShadow: `0 0 0 2px ${dark ? 'rgba(10,14,26,.85)' : 'var(--app-bg)'}` }} />}
      </button>

      {actions}
    </header>
  )
}
