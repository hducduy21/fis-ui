import { useState } from 'react'
import type { ProgressTask, ProjectProgressResponse } from '../../../api/types'
import type { TFn } from '../../../data/i18n'
import { Card } from '../../shared'
import { Epics } from './Epics'
import { SprintBoard } from './SprintBoard'
import { TaskCard } from './TaskCard'
import { TaskDialog } from './TaskDialog'

/** The published progress data, read-only (US-63). */
export function ProgressView({ progress, t }: { progress: ProjectProgressResponse; t: TFn }) {
  const [open, setOpen] = useState<ProgressTask | null>(null)
  const { sprint, backlog, epics } = progress

  return (
    <div className="flex min-w-0 flex-col gap-4">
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
  )
}
