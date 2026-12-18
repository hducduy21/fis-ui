import { useState, useCallback, useRef, useEffect } from 'react'
import { useNavigate, useParams, Navigate } from 'react-router-dom'
import axios from 'axios'
import { Card, StageBadge, Button, Ico, Avatar, StagePipeline } from '../../components/shared'
import { STAGES } from '../../data/mock'
import { useAsync } from '../../hooks/useAsync'
import { AccessDenied } from '../../components/AccessDenied'
import { isAccessDenied } from '../../data/accessDenied'
import { projectsApi } from '../../api/projects'
import { useChatWidget } from '../../components/ChatWidgetContext'
import { ActivityChanges } from '../../components/ActivityChanges'
import { ContractNotice } from '../../components/ContractNotice'
import { ChangeRequestsPanel } from '../../components/projectDetail/ChangeRequestsPanel'
import { ContractDocumentsPanel } from '../../components/projectDetail/contract/ContractDocumentsPanel'
import { ProgressPanel } from '../../components/projectDetail/ProgressPanel'
import { ProjectDetailTabs } from '../../components/projectDetail/ProjectDetailTabs'
import { defaultTabFor } from '../../components/projectDetail/tabs'
import { useProjectTab } from '../../components/projectDetail/useProjectTab'
import { ProjectSpecList } from '../../components/ProjectSpecList'
import { EntitySummary } from '../../components/EntitySummary'
import { referenceUploadErrorMessage } from '../../data/uploadErrors'
import { stageIndex, COVER_BY_TYPE, getTypeLabel, nameHue, relativeTime, formatDate, mimeTypeForReference, base64ToBlob, projectColor } from '../../data/utils'
import { ownPaid, paidPercent } from '../../data/projectBalance'
import { depositOf, formatMoney } from '../../data/money'
import {
  addsToStageLabel,
  canDecidePrice,
  priceStateOf,
  stageFromStep,
  stepLabel,
} from '../../data/projectStep'
import type { TFn } from '../../data/i18n'

const ALLOWED_REF_TYPES = ['image/png', 'image/jpeg', 'application/pdf']
const MAX_REF_FILE_SIZE = 20 * 1024 * 1024
const MAX_REF_FILES = 6

function Spinner({ t }: { t: TFn }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, color: 'var(--app-ink3)' }}>
      {t('common.loading')}
    </div>
  )
}

export function ScreenProjects({ t }: { t: TFn }) {
  const navigate = useNavigate()
  const { data: projects, loading } = useAsync(projectsApi.list)
  const [filterState, setFilterState] = useState('all')

  const list = projects ?? []
  const active = list.filter((p) => p.status === 'ACTIVE')
  const done = list.filter((p) => p.status === 'COMPLETED')

  const shown = filterState === 'active' ? active
    : filterState === 'done' ? done
    : list

  const filters = [
    { k: 'all', l: t('projects.filter_all'), n: list.length },
    { k: 'active', l: t('projects.filter_active'), n: active.length },
    { k: 'done', l: t('projects.filter_done'), n: done.length },
  ]

  if (loading) return <Spinner t={t} />

  return (
    <div className="rsp-page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h1 className="orivo-display" style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--app-ink)' }}>{t('projects.title')}</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--app-ink2)' }}>{t('projects.sub')}</p>
        </div>
        <Button kind="primary" size="md" icon={<Ico.plus />} onClick={() => navigate('/app/projects/new')}>{t('nav.newProject')}</Button>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 18, padding: 4, background: 'var(--ink-100)', borderRadius: 10, width: 'fit-content' }}>
        {filters.map((f) => (
          <button key={f.k} onClick={() => setFilterState(f.k)} style={{ padding: '7px 14px', background: filterState === f.k ? 'var(--app-surface)' : 'transparent', border: 'none', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, fontWeight: filterState === f.k ? 600 : 500, color: filterState === f.k ? 'var(--app-ink)' : 'var(--app-ink2)', cursor: 'pointer', boxShadow: filterState === f.k ? '0 1px 2px rgba(11,17,47,.06)' : 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {f.l}
            <span style={{ fontSize: 11, color: 'var(--app-ink3)', fontVariantNumeric: 'tabular-nums' }}>{f.n}</span>
          </button>
        ))}
      </div>

      <Card pad={0}>
        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <div style={{ minWidth: 680 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 200px 110px 140px 40px', gap: 16, padding: '12px 20px', borderBottom: '1px solid var(--app-border)', fontSize: 11.5, color: 'var(--app-ink2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>
          <div>{t('projects.col_project')}</div>
          <div>{t('projects.col_stage')}</div>
          <div>{t('projects.col_progress')}</div>
          <div>{t('projects.col_due')}</div>
          <div style={{ textAlign: 'right' }}>{t('projects.col_budget')}</div>
          <div></div>
        </div>
        {shown.length === 0 && (
          <div style={{ padding: '40px 20px', textAlign: 'center', fontSize: 14, color: 'var(--app-ink3)' }}>{t('common.noProjectsFound')}</div>
        )}
        {shown.map((p) => {
          const idx = stageIndex(stageFromStep(p.step))
          const cover = COVER_BY_TYPE[p.type]
          return (
            <div key={p.id} onClick={() => navigate(`/app/projects/${p.id}`)} style={{ display: 'grid', gridTemplateColumns: '1fr 140px 200px 110px 140px 40px', gap: 16, padding: '14px 20px', borderBottom: '1px solid var(--app-border)', alignItems: 'center', cursor: 'pointer', transition: 'background .15s' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--ink-50)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: cover, flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginTop: 1 }}>{p.code} · {getTypeLabel(p.type, t)}</div>
                </div>
              </div>
              <div><StageBadge stage={idx} status={p.status} size="sm" t={t} /></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, height: 4, background: 'var(--ink-100)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${p.progress}%`, background: projectColor(idx, p.status), borderRadius: 2 }} />
                </div>
                <div style={{ fontSize: 12, color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right' }}>{p.progress}%</div>
              </div>
              <div style={{ fontSize: 13, color: 'var(--app-ink)', fontWeight: 500 }}>{formatDate(p.dueDate)}</div>
              <div style={{ textAlign: 'right', fontSize: 13, color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{p.price != null ? formatMoney(p.price, p.currency) : '—'}</div>
              <div style={{ color: 'var(--app-ink3)', display: 'flex', justifyContent: 'flex-end' }}><Ico.more style={{ fontSize: 18 }} /></div>
            </div>
          )
        })}
        </div>
        </div>
      </Card>
    </div>
  )
}

/** Serves `projects/:id` and `projects/:projectId/change-requests/:crId`. */
export function ScreenProjectDetail({ t }: { t: TFn }) {
  const params = useParams()
  const projectId = params.id ?? params.projectId ?? ''
  return <ProjectDetail key={projectId} projectId={projectId} crId={params.crId} t={t} />
}

function ProjectDetail({ projectId, crId, t }: { projectId: string; crId?: string; t: TFn }) {

  const { data: project, loading, error, errorCause, refetch: refetchProject } = useAsync(() => projectsApi.get(projectId), [projectId])
  const { data: refList, loading: refsLoading, refetch: refetchRefs } = useAsync(() => projectsApi.references(projectId), [projectId])
  const { openProjectChat } = useChatWidget()

  const [opening, setOpening] = useState<Set<string>>(new Set())
  const [uploadingRefs, setUploadingRefs] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const refFileInputRef = useRef<HTMLInputElement>(null)
  const uploadErrorRef = useRef<HTMLDivElement>(null)
  // BUG-077: the references card sits below the fold on a tall page; bring the error into view.
  useEffect(() => {
    if (uploadError) uploadErrorRef.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }, [uploadError])
  const [submittingPrice, setSubmittingPrice] = useState(false)
  const [priceError, setPriceError] = useState('')
  const { tab, select, openCrId } = useProjectTab({
    base: `/app/projects/${projectId}`,
    step: project?.step,
    crId,
  })

  const handleOpenReference = useCallback(async (refId: string) => {
    setOpening((prev) => new Set(prev).add(refId))
    try {
      const result = await projectsApi.reference(projectId, refId)
      const ref = result.data
      if (result.success && ref?.content) {
        const blob = base64ToBlob(ref.content, mimeTypeForReference(ref.kind, ref.name))
        const blobUrl = URL.createObjectURL(blob)
        window.open(blobUrl, '_blank', 'noreferrer')
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000)
      }
    } finally {
      setOpening((prev) => {
        const next = new Set(prev)
        next.delete(refId)
        return next
      })
    }
  }, [projectId])

  const handleAddReferences = useCallback(async (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return
    setUploadError('')
    const files = Array.from(incoming)
    if (files.length > MAX_REF_FILES) { setUploadError(t('newp_extra.fileMaxError', { n: MAX_REF_FILES })); return }
    for (const file of files) {
      if (file.size === 0) { setUploadError(t('newp_extra.fileEmptyError')); return }
      if (!ALLOWED_REF_TYPES.includes(file.type)) { setUploadError(t('newp_extra.fileTypeError')); return }
      if (file.size > MAX_REF_FILE_SIZE) { setUploadError(t('newp_extra.fileSizeError')); return }
    }
    setUploadingRefs(true)
    try {
      const result = await projectsApi.addReferences(projectId, files)
      if (result.success) {
        refetchRefs()
      } else {
        setUploadError(t('uploadErrors.reference.generic'))
      }
    } catch (err) {
      setUploadError(referenceUploadErrorMessage(err, t))
    } finally {
      setUploadingRefs(false)
    }
  }, [projectId, refetchRefs, t])

  if (loading && !project) return <Spinner t={t} />
  if (isAccessDenied(errorCause)) return <AccessDenied t={t} />
  if (error || !project) return <Navigate to="/app/projects" replace />

  const p = project
  const priceState = priceStateOf(p)

  async function handlePriceDecision(status: 'CONFIRMED' | 'RE_ESTIMATE') {
    const question = status === 'CONFIRMED'
      ? t('detail.confirmPriceConfirm', { price: p.price != null ? formatMoney(p.price, p.currency) : '—' })
      : t('detail.reEstimateConfirm')
    if (!window.confirm(question)) return
    setPriceError('')
    setSubmittingPrice(true)
    try {
      const result = await projectsApi.submitPriceDecision(p.id, status)
      if (result.success) {
        refetchProject()
        if (status === 'CONFIRMED') select('contract')
      } else setPriceError(result.message || t('common.saveFailed'))
    } catch (err) {
      setPriceError(axios.isAxiosError(err) ? (err.response?.data as { message?: string })?.message ?? t('common.saveFailed') : t('common.saveFailed'))
      // 409: the step moved on elsewhere (e.g. another tab), so reload it.
      if (axios.isAxiosError(err) && err.response?.status === 409) refetchProject()
    } finally {
      setSubmittingPrice(false)
    }
  }
  const idx = stageIndex(stageFromStep(p.step))
  const stage = STAGES[idx]
  // Where the customer has something to do at this step.
  const actionTab = canDecidePrice(p) || defaultTabFor(p.step) === 'contract' ? defaultTabFor(p.step) : null
  const cover = COVER_BY_TYPE[p.type]
  const projectLinks = [
    { key: 'board', href: p.links?.boardLink, hint: t('detail.linkHint.board'), label: t('detail.goToBoard'), icon: <Ico.grid /> },
    { key: 'design', href: p.links?.designLink, hint: t('detail.linkHint.design'), label: t('detail.goToDesign'), icon: <Ico.external /> },
    { key: 'docs', href: p.links?.documentsLink, hint: t('detail.linkHint.docs'), label: t('detail.goToDocs'), icon: <Ico.doc /> },
    { key: 'repo', href: p.links?.repoLink, hint: t('detail.linkHint.repo'), label: t('detail.goToRepo'), icon: <Ico.code /> },
    { key: 'meeting', href: p.links?.meetingLink, hint: t('detail.linkHint.meeting'), label: t('detail.goToMeeting'), icon: <Ico.spark /> },
  ].filter((l): l is typeof l & { href: string } => !!l.href)
  // During Build the links are where the client follows progress, so they get a prominent panel instead of the side list.
  const highlightLinks = stage.key === 'build' && projectLinks.length > 0

  return (
    <div className="rsp-page">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: cover, flexShrink: 0, boxShadow: 'var(--shadow-md)' }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 11.5, color: 'var(--app-ink3)', fontFamily: 'var(--font-mono)', letterSpacing: '.05em' }}>{p.code}</span>
              <StageBadge stage={idx} status={p.status} size="sm" t={t} />
              <span style={{ fontSize: 12, color: 'var(--app-ink2)' }}>· {t('detail.ordered')} {formatDate(p.createdAt)}</span>
            </div>
            <h1 className="orivo-display" style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--app-ink)' }}>{p.name}</h1>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--app-ink2)' }}>{getTypeLabel(p.type, t)}{p.price != null ? ' · ' + formatMoney(p.price, p.currency) : ''}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Button kind="secondary" size="md" icon={<Ico.msg style={{ fontSize: 14 }} />} onClick={() => openProjectChat(p.id)}>{t('common.messageTeam')}</Button>
        </div>
      </div>

      {/* Pipeline card */}
      <Card pad={28} style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 11.5, color: 'var(--app-ink2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{t('dash.currentStage')}</div>
            <div className="orivo-display" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: projectColor(idx, p.status) }}>{p.status === 'ACTIVE' ? t('stage.' + stage.key) : t('projectStatus.' + p.status)}</div>
            {p.status === 'ACTIVE' && addsToStageLabel(p.step) && (
              <div className="mt-1 text-[13px] font-semibold text-(--app-ink)">{stepLabel(p.step, t)}</div>
            )}
            <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginTop: 4 }}>{p.progress}{t('detail.complete')} {formatDate(p.dueDate)}</div>
          </div>
          {p.leadName && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11.5, color: 'var(--app-ink2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{t('dash.projectLead')}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar name={p.leadName} size={32} hue={nameHue(p.leadName)} />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{p.leadName}</div>
                  <div style={{ fontSize: 12, color: 'var(--app-ink2)' }}>{t('common.projectLeadRole')}</div>
                </div>
              </div>
            </div>
          )}
        </div>
        <StagePipeline stage={idx} status={p.status} t={t} />
        <ContractNotice project={p} t={t} />
        {p.status === 'ACTIVE' && actionTab && actionTab !== tab && (
          <Button kind="secondary" size="sm" style={{ marginTop: 12 }} onClick={() => select(actionTab)}>
            {t('projectTabs.open', { tab: t(`projectTabs.${actionTab}`) })}
          </Button>
        )}
      </Card>

      <ProjectDetailTabs
        active={tab}
        onSelect={select}
        t={t}
        panels={{
          info: (
            <>
      {p.description && (
        <Card pad={20} style={{ marginBottom: 18 }}>
          <h3 className="m-0 mb-2 text-sm font-semibold text-(--app-ink)">{t('projectTabs.description')}</h3>
          <p className="m-0 text-[14px] leading-relaxed wrap-anywhere whitespace-pre-wrap text-(--app-ink)">{p.description}</p>
        </Card>
      )}

      {highlightLinks && (
        <Card pad={24} style={{ marginBottom: 18, border: '1px solid color-mix(in oklab, var(--stage-build) 35%, transparent)', background: 'linear-gradient(135deg, color-mix(in oklab, var(--stage-build) 9%, var(--app-surface)), var(--app-surface))' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--stage-build)', boxShadow: '0 0 0 4px color-mix(in oklab, var(--stage-build) 20%, transparent)' }} />
            <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--stage-build)', textTransform: 'uppercase', letterSpacing: '.06em' }}>{t('stage.build')}</span>
          </div>
          <h3 className="orivo-display" style={{ margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--app-ink)' }}>{t('detail.buildLinksTitle')}</h3>
          <p style={{ margin: '4px 0 18px', fontSize: 13, color: 'var(--app-ink2)' }}>{t('detail.buildLinksSub')}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            {projectLinks.map((l) => (
              <a key={l.key} href={l.href} target="_blank" rel="noreferrer" className="orivo-link-tile" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, background: 'var(--app-surface)', border: '1px solid var(--app-border)', textDecoration: 'none', minWidth: 0 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--stage-build)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{l.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{l.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--app-ink2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.hint}</div>
                </div>
                <Ico.external style={{ fontSize: 14, color: 'var(--app-ink3)', flexShrink: 0 }} />
              </a>
            ))}
          </div>
        </Card>
      )}

      <div className="mb-[18px] flex flex-col gap-[18px]">
        <ProjectSpecList kind="featureSpecs" projectId={p.id} entries={p.featureSpecs} t={t} />
        <ProjectSpecList kind="nonFunctional" projectId={p.id} entries={p.nonFunctional} t={t} />
      </div>

      <div className="rsp-grid-side" style={{ gap: 18 }}>
        {/* Activity */}
        <Card pad={0}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{t('detail.activity')}</h3>
            <span style={{ fontSize: 12, color: 'var(--app-ink2)' }}>{t('common.lastDays')}</span>
          </div>
          <div style={{ padding: '8px 0' }}>
            {(p.recentActivity ?? []).length === 0 ? (
              <div style={{ padding: '20px', fontSize: 13, color: 'var(--app-ink3)', textAlign: 'center' }}>{t('common.noActivity')}</div>
            ) : (
              (p.recentActivity ?? []).map((a, i) => (
                <div key={a.id} style={{ display: 'flex', gap: 14, padding: '14px 20px', position: 'relative' }}>
                  {i < (p.recentActivity ?? []).length - 1 && <div style={{ position: 'absolute', left: 33, top: 42, bottom: -14, width: 1, background: 'var(--app-border)' }} />}
                  <div style={{ position: 'relative', zIndex: 1 }}><Avatar name={a.actorName} size={32} hue={nameHue(a.actorName)} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, color: 'var(--app-ink)', lineHeight: 1.45 }}>
                      <span style={{ fontWeight: 600 }}>{a.actorName}</span> <span style={{ color: 'var(--app-ink2)' }}>{a.action}</span>
                    </div>
                    <ActivityChanges changes={a.changes} t={t} />
                    <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', marginTop: 2 }}>{relativeTime(a.createdAt, t)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Design & docs links (managed by admin) */}
          {projectLinks.length > 0 && !highlightLinks && (
            <Card pad={0}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--app-border)' }}>
                <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{t('detail.links')}</h3>
              </div>
              <div style={{ padding: '8px 0' }}>
                {projectLinks.map((l) => (
                  <a key={l.key} href={l.href} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', textDecoration: 'none' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 6, background: 'color-mix(in oklab, var(--blue-600) 12%, transparent)', color: 'var(--blue-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{l.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--app-ink)' }}>{l.label}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--app-ink2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.href}</div>
                    </div>
                    <Ico.external style={{ fontSize: 14, color: 'var(--app-ink2)' }} />
                  </a>
                ))}
              </div>
            </Card>
          )}

          <EntitySummary project={p} t={t} />

          {/* References / files */}
          <Card pad={0}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{t('detail.filesRefs')}</h3>
              <input
                ref={refFileInputRef}
                type="file"
                multiple
                accept=".png,.jpg,.jpeg,.pdf"
                style={{ display: 'none' }}
                onChange={(e) => { handleAddReferences(e.target.files); e.target.value = '' }}
              />
              <button
                disabled={uploadingRefs}
                onClick={() => refFileInputRef.current?.click()}
                style={{ background: 'transparent', border: 'none', color: uploadingRefs ? 'var(--app-ink3)' : 'var(--blue-600)', fontSize: 12.5, fontWeight: 600, cursor: uploadingRefs ? 'default' : 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                <Ico.upload style={{ fontSize: 13 }} /> {uploadingRefs ? t('common.loading') : t('common.add')}
              </button>
            </div>
            {uploadError && (
              <div ref={uploadErrorRef} role="alert" style={{ padding: '8px 20px 0', fontSize: 12, color: '#DC2626' }}>{uploadError}</div>
            )}
            <div style={{ padding: '8px 0' }}>
              {refsLoading ? (
                <div style={{ padding: '20px', fontSize: 13, color: 'var(--app-ink3)', textAlign: 'center' }}>{t('common.loading')}</div>
              ) : (refList ?? []).length === 0 ? (
                <div style={{ padding: '20px', fontSize: 13, color: 'var(--app-ink3)', textAlign: 'center' }}>{t('common.noFiles')}</div>
              ) : (
                (refList ?? []).map((f) => {
                  const colors: Record<string, string> = { pdf: '#F43F5E', image: '#0B5FFF', zip: '#F59E0B', fig: '#7C3AED', url: '#10B981' }
                  const c = colors[f.kind] || '#6B7280'
                  const isOpening = opening.has(f.id)
                  return (
                    <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px' }}>
                      <div style={{ width: 32, height: 32, borderRadius: 6, background: `color-mix(in oklab, ${c} 14%, transparent)`, color: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase' }}>{f.kind}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--app-ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                        {f.fileSize && <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{f.fileSize}</div>}
                      </div>
                      <button
                        disabled={isOpening}
                        onClick={() => handleOpenReference(f.id)}
                        style={{ display: 'flex', background: 'transparent', border: 'none', color: isOpening ? 'var(--app-ink3)' : 'var(--app-ink2)', cursor: isOpening ? 'default' : 'pointer', padding: 6, borderRadius: 6, opacity: isOpening ? 0.5 : 1 }}
                      >
                        <Ico.external style={{ fontSize: 14 }} />
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </Card>

          {/* Payment */}
          <Card pad={20}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 14 }}>{t('detail.payment')}</h3>
            {priceState !== 'CONFIRMED' && (
              <div style={{ marginBottom: 16, padding: 14, borderRadius: 10, background: priceState === 'WAITING_CONFIRMATION' ? 'color-mix(in oklab, var(--blue-600) 8%, transparent)' : 'var(--ink-50)', border: '1px solid var(--app-border)' }}>
                <div style={{ fontSize: 13, color: 'var(--app-ink)', lineHeight: 1.5 }}>{t(`detail.priceStatus.${priceState}`)}</div>
                {canDecidePrice(p) && p.price != null && (
                  <>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--app-ink2)', textTransform: 'uppercase', letterSpacing: '.05em', marginTop: 12 }}>{t('detail.estimatedPrice')}</div>
                    <div className="orivo-display" style={{ fontSize: 22, fontWeight: 700, color: 'var(--app-ink)', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>{formatMoney(p.price, p.currency)}</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                      <Button size="sm" onClick={() => handlePriceDecision('CONFIRMED')} disabled={submittingPrice}>{t('detail.confirmPrice')}</Button>
                      <Button kind="secondary" size="sm" onClick={() => handlePriceDecision('RE_ESTIMATE')} disabled={submittingPrice}>{t('detail.reEstimate')}</Button>
                    </div>
                  </>
                )}
              </div>
            )}
            {/* Outside the status box so it survives a refetch that removes the box. */}
            {priceError && <div role="alert" className="mb-4 text-[12.5px] text-red-600">{priceError}</div>}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
              <span className="orivo-display" style={{ fontSize: 24, fontWeight: 700, color: 'var(--app-ink)', letterSpacing: '-0.02em' }}>{formatMoney(ownPaid(p), p.currency)}</span>
              <span style={{ fontSize: 14, color: 'var(--app-ink2)' }}>/ {p.price != null ? formatMoney(p.price, p.currency) : '—'}</span>
            </div>
            {!!p.crPaid && (
              <div className="mb-1.5 flex justify-between gap-3 text-[13px]">
                <span className="text-(--app-ink2)">{t('cr.paidTotal')}</span>
                <span className="font-semibold text-(--app-ink) tabular-nums">{formatMoney(p.crPaid, p.currency)}</span>
              </div>
            )}
            <div className="mb-3 flex justify-between gap-3 text-[13px]">
              <span className="text-(--app-ink2)">{t('contractLock.days')}</span>
              <span data-testid="development-days" className="font-semibold text-(--app-ink) tabular-nums">{p.developmentDays ?? '—'}</span>
            </div>
            <div style={{ height: 6, background: 'var(--ink-100)', borderRadius: 3, overflow: 'hidden', marginBottom: 14 }}>
              <div style={{ height: '100%', width: `${paidPercent(p)}%`, background: 'linear-gradient(90deg, var(--blue-500), var(--blue-700))', borderRadius: 3 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Ico.check style={{ fontSize: 14, color: 'var(--stage-handover)' }} />
                  <span style={{ color: 'var(--app-ink)' }}>{t('detail.deposit')}</span>
                </div>
                <span style={{ color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{p.price != null ? formatMoney(depositOf(p.price, p.currency), p.currency) : '—'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 14, height: 14, borderRadius: 7, border: '1.5px dashed var(--app-ink3)' }} />
                  <span style={{ color: 'var(--app-ink2)' }}>{t('detail.finalBalance')}</span>
                </div>
                <span style={{ color: 'var(--app-ink2)', fontVariantNumeric: 'tabular-nums' }}>{p.price != null ? formatMoney(p.price - depositOf(p.price, p.currency), p.currency) : '—'}</span>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginTop: 14 }}>{t('detail.finalNote')}</div>
          </Card>
        </div>
      </div>
            </>
          ),
          contract: <ContractDocumentsPanel project={p} isOwner t={t} onChanged={refetchProject} />,
          progress: <ProgressPanel projectId={p.id} t={t} />,
          'change-requests': <ChangeRequestsPanel project={p} area="app" crId={openCrId} t={t} />,
        }}
      />
    </div>
  )
}
