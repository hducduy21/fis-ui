import type { ProgressEpic, ProgressSprint, ProgressTask } from '../../../api/types'
import type { TFn } from '../../../data/i18n'
import { parseCalendarDate } from '../../../data/serverDate'
import { formatUiDate } from '../../../data/utils'
import { TaskCard } from './TaskCard'

const COLUMNS = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'] as const

interface Props {
  sprint: ProgressSprint
  epics: ProgressEpic[]
  onOpen: (task: ProgressTask) => void
  t: TFn
}

export function SprintBoard({ sprint, epics, onOpen, t }: Props) {
  const dates = (['start', 'end'] as const).flatMap((key) => {
    const value = key === 'start' ? sprint.startDate : sprint.endDate
    const date = value ? parseCalendarDate(value) : null
    return date ? [`${t(`progressView.${key}`)}: ${formatUiDate(date, t)}`] : []
  })

  return (
    <>
      <h4 className="m-0 text-[14px] font-semibold wrap-anywhere text-(--app-ink)">
        {sprint.name}
      </h4>
      {sprint.goal && (
        <p className="mt-1 mb-0 text-[13px] wrap-anywhere whitespace-pre-wrap text-(--app-ink2)">
          {sprint.goal}
        </p>
      )}
      {dates.length > 0 && (
        <p className="mt-1 mb-0 text-[12px] text-(--app-ink3)">{dates.join(' · ')}</p>
      )}
      {/* Scrolls inside itself on narrow screens; focusable so the keyboard can scroll it. */}
      <div
        role="region"
        aria-label={t('progressView.board')}
        tabIndex={0}
        className="mt-3 grid snap-x auto-cols-[minmax(85%,1fr)] grid-flow-col gap-3 overflow-x-auto pb-1 sm:auto-cols-[minmax(200px,1fr)]"
      >
        {COLUMNS.map((status) => {
          const tasks = sprint.tasks.filter((task) => task.status === status)
          const label = t(`progressView.status.${status}`)
          return (
            <section
              key={status}
              aria-label={label}
              className="min-w-0 snap-start rounded-xl bg-(--app-bg) p-2.5"
            >
              <h5 className="m-0 mb-2 flex justify-between text-[12px] font-semibold text-(--app-ink2) uppercase">
                <span>
                  {status === 'BLOCKED' && <span aria-hidden="true">⚠ </span>}
                  {label}
                </span>
                <span>{tasks.length}</span>
              </h5>
              {tasks.length === 0 ? (
                <p className="m-0 py-3 text-center text-[12px] text-(--app-ink3)">
                  {t('progressView.emptyColumn')}
                </p>
              ) : (
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <TaskCard task={task} epics={epics} onOpen={onOpen} t={t} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </>
  )
}
