import { useLocation } from 'react-router-dom'
import { isNoindexPath } from './noindexRoutes'
import { usePageMeta } from './usePageMeta'

/** Marks app/auth/admin routes `noindex, nofollow`; renders nothing. Mount once inside the router. */
export function RouteMeta() {
  const { pathname } = useLocation()
  usePageMeta({ noindex: isNoindexPath(pathname) })
  return null
}
