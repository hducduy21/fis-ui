import { Link } from 'react-router-dom'
import { zoneHome } from '../auth/postLogin'
import { getSession } from '../auth/session'
import type { TFn } from '../data/i18n'

/**
 * Access-denied page (TC-US11-029). `standalone` is for route guards, which render it
 * outside the app shell; screens render it inside the shell's `<main>`. Calls no API.
 */
export function AccessDenied({ t, standalone = false }: { t: TFn; standalone?: boolean }) {
  const Wrapper = standalone ? 'main' : 'div'
  return (
    <Wrapper
      className={`flex flex-col items-center justify-center gap-3 px-4 py-16 text-center ${standalone ? 'min-h-screen bg-(--app-bg)' : ''}`}
    >
      <h1 className="m-0 text-2xl font-bold text-(--app-ink)">{t('accessDenied.title')}</h1>
      <p className="m-0 max-w-[420px] text-sm text-(--app-ink2)">{t('accessDenied.body')}</p>
      <Link
        to={zoneHome(getSession()?.role)}
        className="mt-2 inline-block rounded-lg bg-(--blue-600) px-6 py-2.5 text-sm font-semibold text-white no-underline"
      >
        {t('accessDenied.home')}
      </Link>
    </Wrapper>
  )
}
