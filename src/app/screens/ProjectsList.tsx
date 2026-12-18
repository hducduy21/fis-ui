import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  EmptyState,
  Pill,
  ProgressBar,
  Skeleton,
  Table,
  TableCaption,
  Tabs,
} from '../../components/ui'
import { LoadError } from '../../components/LoadError'
import { useAsync } from '../../hooks/useAsync'
import { projectsApi } from '../../api/projects'
import type { ProjectSummaryResponse } from '../../api/types'
import { formatMoney } from '../../data/money'
import {
  filterCounts,
  filterProjects,
  nextActionOf,
  STAGE_TONE,
} from '../../data/projectNextAction'
import type { ProjectFilter } from '../../data/projectNextAction'
import { displayProgress, stageFromStep } from '../../data/projectStep'
import { getTypeLabel } from '../../data/utils'
import type { TFn } from '../../data/i18n'

function ListSkeleton({ t }: { t: TFn }) {
  return (
    <div role="status" aria-label={t('common.loading')} className="flex flex-col gap-4">
      <Skeleton width={200} height={32} />
      <Card padded>
        <Skeleton height={240} />
      </Card>
    </div>
  )
}

function StatusPill({ p, t }: { p: ProjectSummaryResponse; t: TFn }) {
  if (p.status === 'CANCELLED') return <Pill tone="gray">{t('projectStatus.CANCELLED')}</Pill>
  const stage = stageFromStep(p.step)
  return <Pill tone={STAGE_TONE[stage]}>{t(`stage.${stage.toLowerCase()}`)}</Pill>
}

function ProjectRow({ p, t }: { p: ProjectSummaryResponse; t: TFn }) {
  const cancelled = p.status === 'CANCELLED'
  const action = nextActionOf(p.step, p.status)
  return (
    <tr>
      <th scope="row">
        <Link to={`/app/projects/${p.id}`} className="block min-h-11 font-semibold wrap-anywhere text-v2-ink">
          {p.name}
          <span className="block text-v2-sm font-normal wrap-anywhere text-v2-ink3">
            {p.code}, {getTypeLabel(p.type, t)}
          </span>
        </Link>
      </th>
      <td>
        <StatusPill p={p} t={t} />
      </td>
      <td>
        {cancelled ? (
          <span className="text-v2-sm text-v2-ink3">—</span>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <ProgressBar value={displayProgress(p)} label={`${p.name} ${displayProgress(p)}%`} />
            </div>
            <span className="w-9 text-right text-v2-sm font-semibold tabular-nums">
              {displayProgress(p)}%
            </span>
          </div>
        )}
      </td>
      <td>
        {action.key ? (
          <span className={action.byCustomer ? 'font-semibold text-v2-blueink' : 'text-v2-ink2'}>
            {t(action.key)}
          </span>
        ) : (
          <span className="text-v2-ink3">—</span>
        )}
      </td>
      <td className="text-right font-semibold tabular-nums">
        {p.price != null ? formatMoney(p.price, p.currency) : t('projects.awaitingQuote')}
      </td>
    </tr>
  )
}

export function ScreenProjects({ t }: { t: TFn }) {
  const { data: projects, loading, error, refetch } = useAsync(projectsApi.list)
  const [filter, setFilter] = useState<ProjectFilter>('all')

  if (loading && projects === null) return <ListSkeleton t={t} />

  const list = projects ?? []
  const counts = filterCounts(list)
  const shown = filterProjects(list, filter)
  const tabs = [
    { id: 'all', label: t('projects.filter_all'), n: counts.all },
    { id: 'active', label: t('projects.filter_active'), n: counts.active },
    { id: 'done', label: t('projects.filter_done'), n: counts.done },
  ]

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="min-w-[240px] flex-1">
          <h2 className="m-0 text-v2-2xl font-bold tracking-tight text-v2-ink">
            {t('projects.title')}
          </h2>
          <p className="m-0 mt-1.5 text-v2-ink2">{t('projects.sub')}</p>
        </div>
        <Link to="/app/projects/new" className="v2-btn v2-btn-primary">
          {t('nav.newProject')}
        </Link>
      </div>

      <Tabs
        label={t('projects.title')}
        idPrefix="projects"
        value={filter}
        onChange={(id) => setFilter(id as ProjectFilter)}
        items={tabs.map((x) => ({
          id: x.id,
          label: (
            <>
              {x.label}
              <span className="text-v2-xs font-semibold text-v2-ink3">{x.n}</span>
            </>
          ),
        }))}
      />

      <Card role="tabpanel" id={`projects-panel-${filter}`} aria-labelledby={`projects-${filter}`}>
        {error !== null && projects === null ? (
          <LoadError t={t} message={error} onRetry={refetch} />
        ) : shown.length === 0 ? (
          list.length === 0 ? (
            <EmptyState
              title={t('emptyStates.projectsTitle')}
              description={t('emptyStates.projectsMsg')}
              action={
                <Link to="/app/projects/new" className="v2-btn v2-btn-primary">
                  {t('emptyStates.createProject')}
                </Link>
              }
            />
          ) : (
            <EmptyState title={t('common.noProjectsFound')} />
          )
        ) : (
          <Table>
            <TableCaption>{t('projects.tableLabel')}</TableCaption>
            <thead>
              <tr>
                <th scope="col" style={{ width: '30%' }}>
                  {t('projects.col_project')}
                </th>
                <th scope="col" style={{ width: '13%' }}>
                  {t('projects.col_stage')}
                </th>
                <th scope="col" style={{ width: '20%' }}>
                  {t('projects.col_progress')}
                </th>
                <th scope="col" style={{ width: '20%' }}>
                  {t('projects.col_next')}
                </th>
                <th scope="col" style={{ width: '17%', textAlign: 'right' }}>
                  {t('projects.col_value')}
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <ProjectRow key={p.id} p={p} t={t} />
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  )
}
