import { useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

export interface SegmentItem {
  id: string
  label: ReactNode
}

/** Single-choice control (radiogroup, arrow keys move and select). */
export function Segmented({
  items,
  value,
  onChange,
  label,
}: {
  items: SegmentItem[]
  value: string
  onChange: (id: string) => void
  label: string
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const move = (to: number) => {
    const next = (to + items.length) % items.length
    onChange(items[next].id)
    refs.current[next]?.focus()
  }
  const onKeyDown = (e: KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') move(index + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') move(index - 1)
    else return
    e.preventDefault()
  }
  return (
    <div role="radiogroup" aria-label={label} className="v2-seg">
      {items.map((it, i) => {
        const checked = it.id === value
        return (
          <button
            key={it.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className="v2-seg-item"
            onClick={() => onChange(it.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {it.label}
          </button>
        )
      })}
    </div>
  )
}
