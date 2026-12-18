import type { ProgressEpic, ProgressTask } from '../../../api/types'
import type { TFn } from '../../../data/i18n'
import { CrLabel } from './CrLabel'

interface Props {
  task: ProgressTask
  epics: ProgressEpic[]
  onOpen: (task: ProgressTask) => void
  /** Outside the board the column no longer says the status. */
  showStatus?: boolean
  t: TFn
  /** UI v2 look (customer screen). */
  v2?: boolean
}

export function TaskCard({ task, epics, onOpen, showStatus = false, t, v2 }: Props) {
  const epic = epics.find((e) => e.id === task.epicId)
  if (v2) {
    return (
      <div className="rounded-v2-sm border border-v2-line bg-v2-surface shadow-[0_1px_2px_rgba(11,17,47,0.05)]">
        <button
          type="button"
          onClick={() => onOpen(task)}
          className="flex min-h-11 w-full cursor-pointer flex-col gap-2 border-0 bg-transparent p-3 text-left"
        >
          <span className="font-semibold wrap-anywhere text-v2-ink">{task.title}</span>
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-v2-xs wrap-anywhere text-v2-ink2">
            {showStatus && <span>{t(`progressView.status.${task.status}`)}</span>}
            {task.priority && <span>{t(`progressView.priority.${task.priority}`)}</span>}
            {task.points != null && <span>{t('progressView.points', { n: task.points })}</span>}
            {task.assignee && <span>{task.assignee}</span>}
            {epic && (
              <span className="rounded-full bg-v2-blue-bg px-2.5 py-0.5 font-medium text-v2-blue">
                {epic.title}
              </span>
            )}
          </span>
        </button>
        {task.crCode && (
          <div className="px-3 pb-3">
            <CrLabel code={task.crCode} t={t} />
          </div>
        )}
      </div>
    )
  }
  return (
    <div className="rounded-lg border border-solid border-(--app-border) bg-(--app-surface)">
      <button
        type="button"
        onClick={() => onOpen(task)}
        className="flex w-full cursor-pointer flex-col gap-1.5 border-0 bg-transparent px-3 py-2.5 text-left"
      >
        <span className="text-[13px] font-semibold wrap-anywhere text-(--app-ink)">
          {task.title}
        </span>
        <span className="flex flex-wrap gap-x-2.5 gap-y-1 text-[12px] wrap-anywhere text-(--app-ink2)">
          {showStatus && <span>{t(`progressView.status.${task.status}`)}</span>}
          {task.priority && <span>{t(`progressView.priority.${task.priority}`)}</span>}
          {task.points != null && <span>{t('progressView.points', { n: task.points })}</span>}
          {task.assignee && <span>{task.assignee}</span>}
          {epic && (
            <span className="rounded-full border border-solid border-(--app-border) px-2">
              {epic.title}
            </span>
          )}
        </span>
      </button>
      {task.crCode && (
        <div className="px-3 pb-2.5">
          <CrLabel code={task.crCode} t={t} />
        </div>
      )}
    </div>
  )
}
