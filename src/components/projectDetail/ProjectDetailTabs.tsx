import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { TFn } from '../../data/i18n'
import { PROJECT_TABS, type ProjectTab } from './tabs'

interface Props {
  active: ProjectTab
  onSelect: (tab: ProjectTab) => void
  panels: Record<ProjectTab, ReactNode>
  t: TFn
}

/** WAI-ARIA tabs. A panel is mounted on its first visit and then only hidden, so edits survive. */
export function ProjectDetailTabs({ active, onSelect, panels, t }: Props) {
  const id = useId()
  const buttons = useRef<Partial<Record<ProjectTab, HTMLButtonElement | null>>>({})
  const [visited, setVisited] = useState<ProjectTab[]>([active])
  if (!visited.includes(active)) setVisited([...visited, active])

  function handleKey(e: KeyboardEvent) {
    const count = PROJECT_TABS.length
    const index = PROJECT_TABS.indexOf(active)
    const target = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[e.key]
    if (target === undefined) return
    e.preventDefault()
    const next = PROJECT_TABS[target]
    onSelect(next)
    buttons.current[next]?.focus()
  }

  return (
    <div className="min-w-0">
      <div
        role="tablist"
        aria-label={t('projectTabs.label')}
        className="mb-[18px] flex gap-1 overflow-x-auto border-b border-(--app-border)"
      >
        {PROJECT_TABS.map((tab) => (
          <button
            key={tab}
            ref={(el) => {
              buttons.current[tab] = el
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${tab}`}
            aria-selected={tab === active}
            aria-controls={`${id}-panel-${tab}`}
            tabIndex={tab === active ? 0 : -1}
            onClick={() => onSelect(tab)}
            onKeyDown={handleKey}
            className={`shrink-0 cursor-pointer border-0 border-b-2 border-solid bg-transparent px-4 py-2.5 text-[13.5px] font-semibold whitespace-nowrap -outline-offset-2 ${
              tab === active
                ? 'border-(--blue-600) text-(--app-ink)'
                : 'border-transparent text-(--app-ink2)'
            }`}
          >
            {t(`projectTabs.${tab}`)}
          </button>
        ))}
      </div>
      {PROJECT_TABS.map((tab) => (
        <div
          key={tab}
          role="tabpanel"
          id={`${id}-panel-${tab}`}
          aria-labelledby={`${id}-tab-${tab}`}
          hidden={tab !== active}
        >
          {visited.includes(tab) && panels[tab]}
        </div>
      ))}
    </div>
  )
}
