import { Link } from 'react-router-dom'
import type { TFn } from '../../data/i18n'
import { Ico } from '../../components/shared'
import { useChatWidget } from '../../components/ChatWidgetContext'
import { BellPopover } from './BellPopover'

export function CustomerHeader({
  t,
  title,
  breadcrumbs,
  unread,
  onNotificationsChange,
}: {
  t: TFn
  title: string
  breadcrumbs?: string[]
  unread: number
  onNotificationsChange: () => void
}) {
  const { open, openWidget, closeWidget } = useChatWidget()
  const crumbs = breadcrumbs?.filter(Boolean)

  return (
    <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-v2-line bg-v2-surface px-7 py-2.5 max-[820px]:static max-[820px]:px-4">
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
                      <Link to="/app/projects" className="text-v2-ink2">{c}</Link>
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
