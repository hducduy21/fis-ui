import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'

/** Controlled popover: closes on outside pointer-down and on Escape (focus returns to the trigger). */
export function Popover({
  open,
  onClose,
  trigger,
  children,
  label,
}: {
  open: boolean
  onClose: () => void
  trigger: (props: { 'aria-expanded': boolean; 'aria-controls': string }) => ReactNode
  children: ReactNode
  label: string
}) {
  const root = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        root.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
  return (
    <div ref={root} className="v2-popover-anchor">
      {trigger({ 'aria-expanded': open, 'aria-controls': id })}
      {open && (
        <div id={id} role="dialog" aria-label={label} className="v2-popover">
          {children}
        </div>
      )}
    </div>
  )
}
