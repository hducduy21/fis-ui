import type { ProgressEpic, ProgressTask } from '../../../api/types'
import type { TFn } from '../../../data/i18n'
import { ActionDialog, secondaryButton } from '../../changeRequests/ActionDialog'
import { CrLabel } from './CrLabel'

interface Props {
  task: ProgressTask
  epics: ProgressEpic[]
  onClose: () => void
  t: TFn
}

/** Read-only view of one task; Esc closes it. */
export function TaskDialog({ task, epics, onClose, t }: Props) {
  const epic = epics.find((e) => e.id === task.epicId)
  const facts: [string, string | null | undefined][] = [
    ['ID', task.id],
    [t('progressView.statusLabel'), t(`progressView.status.${task.status}`)],
    [t('progressView.priorityLabel'), task.priority && t(`progressView.priority.${task.priority}`)],
    [t('progressView.pointsLabel'), task.points == null ? null : String(task.points)],
    [t('progressView.assignee'), task.assignee],
    [t('progressView.epic'), epic?.title],
  ]

  return (
    <ActionDialog title={task.title} onDismiss={onClose}>
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13.5px]">
        {facts.map(
          ([label, value]) =>
            value && (
              <div key={label} className="contents">
                <dt className="text-(--app-ink2)">{label}</dt>
                <dd className="m-0 wrap-anywhere text-(--app-ink)">{value}</dd>
              </div>
            ),
        )}
      </dl>
      {task.crCode && (
        <div className="text-[13.5px]">
          <span className="mr-2 text-(--app-ink2)">{t('progressView.crLabel')}</span>
          <CrLabel code={task.crCode} t={t} onNavigate={onClose} />
        </div>
      )}
      {task.status === 'BLOCKED' && task.blockedReason && (
        <Section title={t('progressView.blockedReason')} text={task.blockedReason} />
      )}
      <Section
        title={t('progressView.description')}
        text={task.description || t('progressView.noDescription')}
      />
      <div className="flex justify-end">
        <button type="button" className={secondaryButton} onClick={onClose}>
          {t('progressView.close')}
        </button>
      </div>
    </ActionDialog>
  )
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h3 className="m-0 mb-1 text-[13px] font-semibold text-(--app-ink)">{title}</h3>
      <p className="m-0 text-[13.5px] leading-relaxed wrap-anywhere whitespace-pre-wrap text-(--app-ink2)">
        {text}
      </p>
    </div>
  )
}
