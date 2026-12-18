/** Customer rail sections and their routes (frozen after US-71). */
export type NavKey = 'dashboard' | 'projects' | 'payments' | 'notifications' | 'settings'

export const NAV_PATHS: Record<NavKey, string> = {
  dashboard: '/app/dashboard',
  projects: '/app/projects',
  payments: '/app/payments',
  notifications: '/app/notifications',
  settings: '/app/settings',
}

export const ORDER: NavKey[] = ['dashboard', 'projects', 'payments', 'notifications', 'settings']

/** Active section of a customer path (dashboard also for `/app`). */
export function activeNavKey(pathname: string): NavKey | null {
  if (pathname === '/app' || pathname === '/app/') return 'dashboard'
  const hit = ORDER.find((k) => pathname === NAV_PATHS[k] || pathname.startsWith(`${NAV_PATHS[k]}/`))
  return hit ?? null
}
