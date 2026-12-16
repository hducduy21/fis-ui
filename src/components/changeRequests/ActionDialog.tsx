import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'

export const primaryButton =
  'cursor-pointer rounded-[7px] border-0 bg-(--blue-600) px-3.5 py-2 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60'
export const secondaryButton =
  'cursor-pointer rounded-[7px] border border-(--app-border) bg-transparent px-3.5 py-2 text-[13px] font-semibold text-(--app-ink) disabled:cursor-not-allowed disabled:opacity-60'
export const dangerButton =
  'cursor-pointer rounded-[7px] border-0 bg-red-600 px-3.5 py-2 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60'

/** Modal confirmation: Escape dismisses, focus starts inside and returns to the opener. */
export function ActionDialog({
  title,
  onDismiss,
  children,
}: {
  title: string
  onDismiss: () => void
  children: ReactNode
}) {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    panel.current?.querySelector<HTMLElement>('textarea, button')?.focus()
    return () => opener?.focus()
  }, [])

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onDismiss()
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="flex max-h-[90vh] w-full max-w-[460px] flex-col gap-3 overflow-y-auto rounded-2xl bg-(--app-surface) p-5 shadow-2xl"
      >
        <h2 id={id} className="m-0 text-base font-bold text-(--app-ink)">
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}
