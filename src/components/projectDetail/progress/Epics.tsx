import { useEffect, useRef, useState } from 'react'
import type { ProgressEpic, ProgressTask } from '../../../api/types'
import type { TFn } from '../../../data/i18n'
import { SafeMarkdown } from './SafeMarkdown'
import { TaskCard } from './TaskCard'

interface Props {
  epics: ProgressEpic[]
  /** Sprint and backlog tasks. */
  tasks: ProgressTask[]
  onOpenTask: (task: ProgressTask) => void
  t: TFn
  /** UI v2 look of the list (customer screen); the open epic keeps its layout. */
  v2?: boolean
}

/** The epic list, or the epic that is open with its content and tasks. */
export function Epics({ epics, tasks, onOpenTask, t, v2 }: Props) {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = epics.find((e) => e.id === openId)
  const title = useRef<HTMLHeadingElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const lastOpen = useRef<string | null>(null)

  // Focus follows the view: the epic's title, then back to the row that was opened.
  useEffect(() => {
    if (openId) title.current?.focus()
    else if (lastOpen.current) buttons.current.get(lastOpen.current)?.focus()
    lastOpen.current = openId
  }, [openId])

  if (epics.length === 0) {
    return v2 ? (
      <p className="m-0 rounded-v2-md border-[1.5px] border-dashed border-v2-line py-5 text-center text-v2-sm text-v2-ink3">
        {t('progressView.noEpics')}
      </p>
    ) : (
      <p className="m-0 text-[13px] text-(--app-ink3)">{t('progressView.noEpics')}</p>
    )
  }

  if (open) {
    const own = tasks.filter((task) => task.epicId === open.id)
    return (
      <div className="min-w-0">
        <button
          type="button"
          onClick={() => setOpenId(null)}
          className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-(--blue-600)"
        >
          {t('progressView.backToEpics')}
        </button>
        <h4
          ref={title}
          tabIndex={-1}
          className="mt-3 mb-1 text-[18px] font-bold wrap-anywhere text-(--app-ink)"
        >
          {open.title}
        </h4>
        <EpicStatus epic={open} t={t} />
        {open.content ? (
          <SafeMarkdown content={open.content} />
        ) : (
          <p className="text-[13px] wrap-anywhere whitespace-pre-wrap text-(--app-ink2)">
            {open.summary || t('progressView.noContent')}
          </p>
        )}
        <h5 className="mt-4 mb-2 text-[13px] font-semibold text-(--app-ink)">
          {t('progressView.epicTasks')}
        </h5>
        {own.length === 0 ? (
          <p className="m-0 text-[13px] text-(--app-ink3)">{t('progressView.noEpicTasks')}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {own.map((task) => (
              <li key={task.id}>
                <TaskCard task={task} epics={epics} onOpen={onOpenTask} showStatus t={t} v2={v2} />
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <ul aria-label={t('progressView.epics')} className="m-0 flex list-none flex-col gap-2 p-0">
      {epics.map((epic) => (
        <li key={epic.id}>
          <button
            ref={(el) => {
              if (el) buttons.current.set(epic.id, el)
              else buttons.current.delete(epic.id)
            }}
            type="button"
            onClick={() => setOpenId(epic.id)}
            className={
              v2
                ? 'flex min-h-11 w-full cursor-pointer flex-col items-start gap-1 rounded-v2-md border border-solid border-v2-line bg-v2-surface px-3.5 py-3 text-left'
                : 'flex w-full cursor-pointer flex-col items-start gap-1 rounded-lg border border-solid border-(--app-border) bg-(--app-surface) px-3 py-2.5 text-left'
            }
          >
            <span
              className={`font-semibold wrap-anywhere ${v2 ? 'text-v2-ink' : 'text-[13.5px] text-(--app-ink)'}`}
            >
              {epic.title}
            </span>
            <EpicStatus epic={epic} t={t} />
            {epic.summary && (
              <span className="text-[12.5px] wrap-anywhere text-(--app-ink2)">{epic.summary}</span>
            )}
            {v2 && <EpicCount epic={epic} tasks={tasks} t={t} />}
          </button>
        </li>
      ))}
    </ul>
  )
}

function EpicStatus({ epic, t }: { epic: ProgressEpic; t: TFn }) {
  if (!epic.status) return null
  return (
    <span className="text-[12px] font-semibold text-(--app-ink2)">
      {t(`progressView.status.${epic.status}`)}
    </span>
  )
}

function EpicCount({ epic, tasks, t }: { epic: ProgressEpic; tasks: ProgressTask[]; t: TFn }) {
  const own = tasks.filter((task) => task.epicId === epic.id)
  if (own.length === 0) return null
  const done = own.filter((task) => task.status === 'DONE').length
  return (
    <span className="text-v2-xs text-v2-ink3">
      {t('projectDetail.progress.epicTasks', { done, total: own.length })}
    </span>
  )
}
