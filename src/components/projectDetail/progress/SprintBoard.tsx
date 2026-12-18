import type { ProgressEpic, ProgressSprint, ProgressTask } from '../../../api/types'
import type { TFn } from '../../../data/i18n'
import { businessToday, parseCalendarDate } from '../../../data/serverDate'
import { formatUiDate } from '../../../data/utils'
import { ProgressBar } from '../../ui'
import { TaskCard } from './TaskCard'

const COLUMNS = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'] as const

const DOT: Record<(typeof COLUMNS)[number], string> = {
  TODO: 'var(--v2-ink3)',
  IN_PROGRESS: 'var(--v2-blue)',
  BLOCKED: 'var(--v2-redink)',
  DONE: 'var(--v2-okink)',
}

const DAY = 86_400_000

interface Props {
  sprint: ProgressSprint
  epics: ProgressEpic[]
  onOpen: (task: ProgressTask) => void
  t: TFn
  /** UI v2 look (customer screen). */
  v2?: boolean
}

export function SprintBoard({ sprint, epics, onOpen, t, v2 }: Props) {
  const dates = (['start', 'end'] as const).flatMap((key) => {
    const value = key === 'start' ? sprint.startDate : sprint.endDate
    const date = value ? parseCalendarDate(value) : null
    return date ? [`${t(`progressView.${key}`)}: ${formatUiDate(date, t)}`] : []
  })

  if (v2) {
    const start = sprint.startDate ? parseCalendarDate(sprint.startDate) : null
    const end = sprint.endDate ? parseCalendarDate(sprint.endDate) : null
    const today = parseCalendarDate(businessToday())
    const left = end && today ? Math.round((end.getTime() - today.getTime()) / DAY) : null
    const range = [start, end].map((d) => (d ? formatUiDate(d, t) : null)).filter(Boolean)
    const subtitle = [
      range.join(' → '),
      left != null && left >= 0 ? t('projectDetail.progress.daysLeft', { n: left }) : null,
    ]
      .filter(Boolean)
      .join(' · ')
    const done = sprint.tasks.filter((task) => task.status === 'DONE').length
    const total = sprint.tasks.length
    return (
      <>
        <div className="mb-[18px] flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-[1_1_260px]">
            <h4 className="m-0 text-lg font-bold tracking-tight wrap-anywhere text-v2-ink">
              {sprint.name}
            </h4>
            {subtitle && <div className="mt-0.5 text-v2-sm text-v2-ink3">{subtitle}</div>}
            {sprint.goal && (
              <p className="mt-1 mb-0 text-v2-sm wrap-anywhere whitespace-pre-wrap text-v2-ink2">
                {sprint.goal}
              </p>
            )}
          </div>
          <div className="min-w-0 max-w-[360px] flex-[1_1_240px]">
            <div className="mb-1.5 flex justify-between text-v2-sm">
              <span className="text-v2-ink3">{t('projectDetail.progress.completed')}</span>
              <b>{t('projectDetail.progress.doneOf', { done, total })}</b>
            </div>
            <ProgressBar
              value={total === 0 ? 0 : (done / total) * 100}
              label={t('projectDetail.progress.completed')}
            />
          </div>
        </div>
        {/* Wraps on narrow screens; focusable so the keyboard can reach the region. */}
        <div
          role="region"
          aria-label={t('progressView.board')}
          tabIndex={0}
          className="flex flex-wrap gap-3"
        >
          {COLUMNS.map((status) => {
            const tasks = sprint.tasks.filter((task) => task.status === status)
            const label = t(`progressView.status.${status}`)
            return (
              <section
                key={status}
                aria-label={label}
                className="min-h-[170px] min-w-0 flex-[1_1_210px] rounded-v2-md border border-v2-fill bg-v2-bg p-3"
              >
                <h5 className="m-0 mb-2.5 flex items-center gap-2 text-v2-xs font-semibold tracking-wider text-v2-ink3 uppercase">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ background: DOT[status] }}
                  />
                  <span className="flex-1">{label}</span>
                  <span className="rounded-full border border-v2-line bg-v2-surface px-2 py-px tracking-normal text-v2-ink normal-case">
                    {tasks.length}
                  </span>
                </h5>
                {tasks.length === 0 ? (
                  <p className="m-0 rounded-v2-sm border-[1.5px] border-dashed border-v2-line py-6 text-center text-v2-sm text-v2-ink3">
                    {t('progressView.emptyColumn')}
                  </p>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {tasks.map((task) => (
                      <li key={task.id}>
                        <TaskCard v2 task={task} epics={epics} onOpen={onOpen} t={t} />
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
