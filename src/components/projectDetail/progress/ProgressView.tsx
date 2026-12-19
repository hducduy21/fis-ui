import { useMemo, useState } from 'react'
import type { ProgressTask, ProjectProgressResponse } from '../../../api/types'
import type { TFn } from '../../../data/i18n'
import { ALL, CONTRACT, crCodesOf, matchesScope } from '../../../data/progressFilter'
import { Card } from '../../shared'
import { Card as V2Card } from '../../ui'
import { CrContext } from './crContext'
import { Epics } from './Epics'
import { SprintBoard } from './SprintBoard'
import { TaskCard } from './TaskCard'
import { TaskDialog } from './TaskDialog'

interface Props {
  progress: ProjectProgressResponse
  /** `/app/projects/{id}` or `/admin/projects/{id}`: where a CR label leads. */
  base: string
  t: TFn
  /** UI v2 look (customer screen); the default keeps the admin look. */
  v2?: boolean
}

/** The published progress data, read-only (US-63, US-66). */
export function ProgressView({ progress, base, t, v2 }: Props) {
  const [open, setOpen] = useState<ProgressTask | null>(null)
  const [scope, setScope] = useState(ALL)
  const { epics } = progress
  const sprintTasks = useMemo(() => progress.sprint?.tasks ?? [], [progress.sprint])
  const codes = useMemo(
    () => crCodesOf([...sprintTasks, ...progress.backlog]),
    [sprintTasks, progress.backlog],
  )
  // A scope that a new upload no longer has falls back to All.
  const active = scope === ALL || scope === CONTRACT || codes.includes(scope) ? scope : ALL
  const keep = (task: ProgressTask) => matchesScope(task, active)
  const sprint = progress.sprint ? { ...progress.sprint, tasks: sprintTasks.filter(keep) } : null
  const backlog = progress.backlog.filter(keep)
  const crContext = useMemo(() => ({ refs: progress.changeRequests, base }), [progress, base])

  if (v2) {
    const h2 = 'm-0 text-base font-bold tracking-tight text-v2-ink'
    return (
      <CrContext.Provider value={crContext}>
        <div className="flex min-w-0 flex-col gap-5">
          {codes.length > 0 && (
            <label className="flex flex-wrap items-center gap-2 text-v2-sm text-v2-ink2">
              {t('progressView.scope')}
              <select
                value={active}
                onChange={(e) => setScope(e.target.value)}
                className="v2-input v2-input-auto"
              >
                <option value={ALL}>{t('progressView.scopeAll')}</option>
                <option value={CONTRACT}>{t('progressView.scopeContract')}</option>
                {codes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
          )}

          <V2Card padded>
            <h3 className="sr-only">{t('progressView.sprint')}</h3>
            {sprint ? (
              <SprintBoard v2 sprint={sprint} epics={epics} onOpen={setOpen} t={t} />
            ) : (
              <p className="m-0 text-center text-v2-sm text-v2-ink3">
                {t('progressView.noSprint')}
              </p>
            )}
          </V2Card>

          <div className="flex flex-wrap items-start gap-5">
            <V2Card padded className="min-w-0 flex-[1_1_320px]">
              <h3 className={`${h2} mb-3.5`}>{t('progressView.backlog')}</h3>
              {backlog.length === 0 ? (
                <p className="m-0 rounded-v2-md border-[1.5px] border-dashed border-v2-line py-5 text-center text-v2-sm text-v2-ink3">
                  {t('progressView.emptyBacklog')}
                </p>
              ) : (
                <ul
                  aria-label={t('progressView.backlog')}
                  className="m-0 flex list-none flex-col gap-2 p-0"
                >
                  {backlog.map((task) => (
                    <li key={task.id}>
                      <TaskCard v2 task={task} epics={epics} onOpen={setOpen} showStatus t={t} />
                    </li>
                  ))}
                </ul>
              )}
            </V2Card>

            <V2Card padded className="min-w-0 flex-[1_1_320px]">
              <h3 className={`${h2} mb-3.5`}>{t('progressView.epics')}</h3>
              <Epics
                v2
                epics={epics}
                tasks={[...(sprint?.tasks ?? []), ...backlog]}
                onOpenTask={setOpen}
                t={t}
              />
            </V2Card>
          </div>

          {open && <TaskDialog task={open} epics={epics} onClose={() => setOpen(null)} t={t} />}
        </div>
      </CrContext.Provider>
    )
  }

  return (
    <CrContext.Provider value={crContext}>
      <div className="flex min-w-0 flex-col gap-4">
        {codes.length > 0 && (
          <label className="flex flex-wrap items-center gap-2 text-[13px] text-(--app-ink2)">
            {t('progressView.scope')}
            <select
              value={active}
              onChange={(e) => setScope(e.target.value)}
              className="rounded-lg border border-solid border-(--app-border) bg-(--app-surface) px-2 py-1.5 text-[13px] text-(--app-ink)"
            >
              <option value={ALL}>{t('progressView.scopeAll')}</option>
              <option value={CONTRACT}>{t('progressView.scopeContract')}</option>
              {codes.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>
        )}

        <Card pad={20}>
          <h3 className="m-0 mb-3 text-sm font-semibold text-(--app-ink)">
            {t('progressView.sprint')}
          </h3>
          {sprint ? (
            <SprintBoard sprint={sprint} epics={epics} onOpen={setOpen} t={t} />
          ) : (
            <p className="m-0 text-[13px] text-(--app-ink3)">{t('progressView.noSprint')}</p>
          )}
        </Card>

        <Card pad={20}>
          <h3 className="m-0 mb-3 text-sm font-semibold text-(--app-ink)">
            {t('progressView.backlog')}
          </h3>
          {backlog.length === 0 ? (
            <p className="m-0 text-[13px] text-(--app-ink3)">{t('progressView.emptyBacklog')}</p>
          ) : (
            <ul
              aria-label={t('progressView.backlog')}
              className="m-0 flex list-none flex-col gap-2 p-0"
            >
              {backlog.map((task) => (
                <li key={task.id}>
                  <TaskCard task={task} epics={epics} onOpen={setOpen} showStatus t={t} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card pad={20}>
          <h3 className="m-0 mb-3 text-sm font-semibold text-(--app-ink)">
            {t('progressView.epics')}
          </h3>
          <Epics
            epics={epics}
            tasks={[...(sprint?.tasks ?? []), ...backlog]}
            onOpenTask={setOpen}
            t={t}
          />
        </Card>

        {open && <TaskDialog task={open} epics={epics} onClose={() => setOpen(null)} t={t} />}
      </div>
    </CrContext.Provider>
  )
}
