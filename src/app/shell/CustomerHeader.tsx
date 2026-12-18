import { Link } from 'react-router-dom'
import type { AppLang, TFn } from '../../data/i18n'
import { Ico } from '../../components/shared'
import { useChatWidget } from '../../components/ChatWidgetContext'
import { BellPopover } from './BellPopover'

export function CustomerHeader({
  t,
  title,
  breadcrumbs,
  unread,
  onNotificationsChange,
  lang,
  setLang,
  dark,
  setDark,
}: {
  t: TFn
  title: string
  breadcrumbs?: string[]
  unread: number
  onNotificationsChange: () => void
  lang?: AppLang
  setLang?: (l: AppLang) => void
  dark?: boolean
  setDark?: (d: boolean) => void
}) {
  const { open, openWidget, closeWidget } = useChatWidget()
  const crumbs = breadcrumbs?.filter(Boolean)

  return (
    <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-v2-line bg-v2-surface px-7 py-2.5 compact:static compact:px-4">
      <div className="min-w-0 flex-1">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label={t('shell.breadcrumb')}>
            <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-[12.5px] text-v2-ink2">
              {crumbs.map((c, i) => {
                const last = i === crumbs.length - 1
                return (
                  <li key={`${i}-${c}`} className="flex items-center gap-1.5">
                    {i > 0 && <span aria-hidden="true">/</span>}
                    {last ? (
                      <span aria-current="page" className="font-semibold text-v2-ink">{c}</span>
                    ) : i === 0 ? (
                      <Link to="/app/projects" className="-my-2 inline-flex min-h-11 min-w-11 items-center justify-center text-v2-ink2">{c}</Link>
                    ) : (
                      <span>{c}</span>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>
        )}
        <h1 className="m-0 truncate text-[18px] font-bold text-v2-ink">{title}</h1>
      </div>

      {lang && setLang && (
        <button
          type="button"
          aria-label={`${lang.toUpperCase()} ${t('shell.language')}`}
          title={t('shell.language')}
          onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
          className="flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-v2-sm border border-v2-line bg-v2-surface px-2.5 text-[13px] font-semibold text-v2-ink hover:bg-v2-fill"
        >
          {lang.toUpperCase()}
        </button>
      )}
      {setDark && (
        <button
          type="button"
          aria-label={dark ? t('shell.themeLight') : t('shell.themeDark')}
          aria-pressed={!!dark}
          title={dark ? t('shell.themeLight') : t('shell.themeDark')}
          onClick={() => setDark(!dark)}
          className="flex size-11 cursor-pointer items-center justify-center rounded-v2-sm border border-v2-line bg-v2-surface text-[17px] text-v2-ink hover:bg-v2-fill"
        >
          <span aria-hidden="true">{dark ? '☀' : '☾'}</span>
        </button>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t('shell.chat')}
        title={t('shell.chat')}
        onClick={() => (open ? closeWidget() : openWidget())}
        className="flex size-11 cursor-pointer items-center justify-center rounded-v2-sm border border-v2-line bg-v2-surface text-[17px] text-v2-ink hover:bg-v2-fill"
      >
        <Ico.msg />
      </button>
      <BellPopover t={t} unread={unread} onChange={onNotificationsChange} />
    </header>
  )
}
