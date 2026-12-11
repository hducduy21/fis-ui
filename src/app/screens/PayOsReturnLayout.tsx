import type { ReactNode } from 'react'

export type PayOsTone = 'success' | 'danger' | 'info' | 'warning'

const TONE: Record<PayOsTone, { bg: string; fg: string }> = {
  success: { bg: '#dcfce7', fg: '#16a34a' },
  danger: { bg: '#fee2e2', fg: '#dc2626' },
  info: { bg: 'var(--blue-50)', fg: 'var(--blue-600)' },
  warning: { bg: 'rgba(234,179,8,.15)', fg: '#a16207' },
}

const ICON: Record<PayOsTone, ReactNode> = {
  success: <path d="M20 6L9 17l-5-5" />,
  danger: <path d="M18 6L6 18M6 6l12 12" />,
  info: <path d="M12 3a9 9 0 1 0 9 9" />,
  warning: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
}

/** Shared frame of the PayOS return pages (success/cancel). */
export function PayOsReturnLayout({
  tone,
  title,
  orderLine,
  children,
  busy = false,
}: {
  tone: PayOsTone
  title: string
  orderLine?: string | null
  children: ReactNode
  busy?: boolean
}) {
  const { bg, fg } = TONE[tone]
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--app-bg)] px-4">
      <div className="w-full max-w-[400px] px-8 py-12 text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-6 flex h-[72px] w-[72px] items-center justify-center rounded-full"
          style={{ background: bg }}
        >
          <svg
            viewBox="0 0 24 24"
            width={36}
            height={36}
            fill="none"
            stroke={fg}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={busy ? 'animate-spin' : undefined}
          >
            {ICON[tone]}
          </svg>
        </div>
        <div role="status" aria-live="polite" aria-busy={busy}>
          <h1 className="mb-2 text-[22px] font-bold text-[var(--app-ink)]">{title}</h1>
          {orderLine && <p className="mb-1.5 text-[13px] text-[var(--app-ink2)]">{orderLine}</p>}
          {children}
        </div>
      </div>
    </main>
  )
}

export const payOsBodyClass = 'mb-8 text-sm text-[var(--app-ink2)]'
export const payOsButtonClass =
  'inline-block cursor-pointer rounded-lg border-0 bg-[var(--blue-600)] px-6 py-2.5 text-sm font-semibold text-white no-underline'
