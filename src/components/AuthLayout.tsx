import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { OrivoLockup, LangSwitch } from './shared'
import type { AppLang } from '../data/i18n'

/** Hollow ring joined to a solid blue disc (UI v2 auth artwork). */
function AuthArtwork() {
  return (
    <div aria-hidden="true" className="-mr-[18%] flex w-[118%] items-center">
      <span className="aspect-square w-[38%] flex-none rounded-full border-[clamp(22px,3.1vw,44px)] border-white" />
      <span className="-mx-[2%] h-[clamp(18px,2.6vw,38px)] w-[12%] flex-none bg-white" />
      <span className="aspect-square w-[52%] flex-none rounded-full bg-[#0B5FFF]" />
    </div>
  )
}

/** Two-column auth page: form on the left, dark brand panel on the right (hidden below 820px). */
export function AuthLayout({
  lang,
  setLang,
  title,
  subtitle,
  visualTitle,
  visualSub,
  children,
}: {
  lang: AppLang
  setLang: (l: AppLang) => void
  title: string
  subtitle: string
  visualTitle: string
  visualSub: string
  children: ReactNode
}) {
  return (
    <div className="rsp-auth-grid" style={{ background: 'var(--app-bg)' }}>
      <main className="flex min-w-0 flex-col px-[clamp(20px,4vw,56px)] py-8">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Orivo" className="flex min-h-11 items-center">
            <OrivoLockup height={30} />
          </Link>
          <LangSwitch lang={lang} setLang={setLang} />
        </div>
        <div className="m-auto flex w-full max-w-[420px] flex-col gap-[18px] py-10">
          <div>
            <h1 className="orivo-display m-0 text-4xl leading-[1.1] font-bold tracking-[-0.03em] text-[var(--app-ink)]">
              {title}
            </h1>
            <p className="mb-0 mt-2 text-base leading-normal text-[var(--app-ink2)]">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
      <aside className="rsp-auth-right flex-col justify-between gap-12 overflow-hidden bg-[#0A0E1A] p-[clamp(28px,5vw,72px)] text-white">
        <div className="flex flex-1 items-center">
          <AuthArtwork />
        </div>
        <div>
          <h2 className="orivo-display m-0 text-[clamp(30px,3.2vw,44px)] leading-[1.08] font-bold tracking-[-0.035em] text-balance">
            {visualTitle}
          </h2>
          <p className="mb-0 mt-3.5 max-w-[30em] text-[17px] leading-normal text-gray-300">
            {visualSub}
          </p>
        </div>
      </aside>
    </div>
  )
}

export const AUTH_INPUT =
  'min-h-[46px] w-full rounded-[10px] border border-[var(--app-border)] bg-[var(--app-surface)] px-3.5 py-2.5 text-sm text-[var(--app-ink)]'
export const AUTH_PRIMARY =
  'inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl border-0 bg-[#0B5FFF] px-[18px] text-sm font-semibold text-white hover:bg-[#0A4ACC] disabled:cursor-not-allowed disabled:opacity-70'
export const AUTH_SECONDARY =
  'inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-[18px] text-sm font-semibold text-[var(--app-ink)] no-underline'
