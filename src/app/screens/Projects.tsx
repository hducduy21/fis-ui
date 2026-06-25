import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate, useParams, Navigate } from 'react-router-dom'
import { Card, StageBadge, Button, Ico, Avatar, StagePipeline } from '../../components/shared'
import { STAGES } from '../../data/mock'
import { useAsync } from '../../hooks/useAsync'
import { projectsApi } from '../../api/projects'
import { useChatWidget } from '../../components/ChatWidgetContext'
import { stageIndex, COVER_BY_TYPE, getTypeLabel, nameHue, relativeTime, formatDate, mimeTypeForReference, base64ToBlob } from '../../data/utils'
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
          <h1 className="fis-display" style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--app-ink)' }}>{t('projects.title')}</h1>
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
          const idx = stageIndex(p.stage)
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
              <div><StageBadge stage={idx} size="sm" t={t} /></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, height: 4, background: 'var(--ink-100)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${p.progress}%`, background: STAGES[idx].color, borderRadius: 2 }} />
                </div>
                <div style={{ fontSize: 12, color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right' }}>{p.progress}%</div>
              </div>
              <div style={{ fontSize: 13, color: 'var(--app-ink)', fontWeight: 500 }}>{formatDate(p.dueDate)}</div>
              <div style={{ textAlign: 'right', fontSize: 13, color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{p.price != null ? '$' + p.price.toLocaleString() : '—'}</div>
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

export function ScreenProjectDetail({ t }: { t: TFn }) {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const projectId = id ?? ''

  const { data: project, loading, error, refetch: refetchProject } = useAsync(() => projectsApi.get(projectId), [projectId])
  const { data: refList, loading: refsLoading, refetch: refetchRefs } = useAsync(() => projectsApi.references(projectId), [projectId])
  const { openProjectChat } = useChatWidget()

  const [opening, setOpening] = useState<Set<string>>(new Set())
  const [uploadingRefs, setUploadingRefs] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const refFileInputRef = useRef<HTMLInputElement>(null)
  const [linksPopupOpen, setLinksPopupOpen] = useState(false)
  const [linkForm, setLinkForm] = useState({ designLink: '', documentsLink: '', repoLink: '', meetingLink: '' })
  const [savingLinks, setSavingLinks] = useState(false)
  const popupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (project) {
      setLinkForm({ designLink: project.designLink ?? '', documentsLink: project.documentsLink ?? '', repoLink: project.repoLink ?? '', meetingLink: project.meetingLink ?? '' })
    }
  }, [project])

  useEffect(() => {
    if (!linksPopupOpen) return
    function onOutside(e: globalThis.MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setLinksPopupOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [linksPopupOpen])

  const handleSaveLinks = useCallback(async () => {
    setSavingLinks(true)
    try {
      await projectsApi.updateLinks(projectId, {
        designLink: linkForm.designLink || null,
        documentsLink: linkForm.documentsLink || null,
        repoLink: linkForm.repoLink || null,
        meetingLink: linkForm.meetingLink || null,
      })
      setLinksPopupOpen(false)
      refetchProject()
    } finally {
      setSavingLinks(false)
    }
  }, [projectId, linkForm, refetchProject])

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
      if (!ALLOWED_REF_TYPES.includes(file.type)) { setUploadError(t('newp_extra.fileTypeError')); return }
      if (file.size > MAX_REF_FILE_SIZE) { setUploadError(t('newp_extra.fileSizeError')); return }
    }
    setUploadingRefs(true)
    try {
      const result = await projectsApi.addReferences(projectId, files)
      if (result.success) {
        refetchRefs()
      } else {
        setUploadError(result.message ?? t('common.saveFailed'))
      }
    } catch {
      setUploadError(t('common.saveFailed'))
    } finally {
      setUploadingRefs(false)
    }
  }, [projectId, refetchRefs, t])

  if (loading) return <Spinner t={t} />
  if (error || !project) return <Navigate to="/app/projects" replace />

  const p = project
  const idx = stageIndex(p.stage)
  const stage = STAGES[idx]
  const cover = COVER_BY_TYPE[p.type]

  return (
    <div className="rsp-page">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: cover, flexShrink: 0, boxShadow: 'var(--shadow-md)' }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 11.5, color: 'var(--app-ink3)', fontFamily: 'var(--font-mono)', letterSpacing: '.05em' }}>{p.code}</span>
              <StageBadge stage={idx} size="sm" t={t} />
              <span style={{ fontSize: 12, color: 'var(--app-ink2)' }}>· {t('detail.ordered')} {formatDate(p.createdAt)}</span>
            </div>
            <h1 className="fis-display" style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--app-ink)' }}>{p.name}</h1>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--app-ink2)' }}>{getTypeLabel(p.type, t)}{p.price != null ? ' · $' + p.price.toLocaleString() : ''}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {p.designLink && (
            <a href={p.designLink} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              <Button kind="secondary" size="md" icon={<Ico.external style={{ fontSize: 13 }} />}>{t('detail.goToDesign')}</Button>
            </a>
          )}
          {p.documentsLink && (
            <a href={p.documentsLink} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              <Button kind="secondary" size="md" icon={<Ico.doc style={{ fontSize: 13 }} />}>{t('detail.goToDocs')}</Button>
            </a>
          )}
          {p.repoLink && (
            <a href={p.repoLink} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              <Button kind="secondary" size="md" icon={<Ico.code style={{ fontSize: 13 }} />}>{t('detail.goToRepo')}</Button>
            </a>
          )}
          {p.meetingLink && (
            <a href={p.meetingLink} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              <Button kind="secondary" size="md" icon={<Ico.spark style={{ fontSize: 13 }} />}>{t('detail.goToMeeting')}</Button>
            </a>
          )}
          <Button kind="secondary" size="md" icon={<Ico.msg style={{ fontSize: 14 }} />} onClick={() => openProjectChat(p.id)}>{t('common.messageTeam')}</Button>
          {/* Link settings popup */}
          <div style={{ position: 'relative' }} ref={popupRef}>
            <button
              onClick={() => setLinksPopupOpen((v) => !v)}
              title={t('detail.linkSettings')}
              style={{
                width: 36, height: 36, borderRadius: 8,
                background: linksPopupOpen ? 'var(--ink-100)' : 'transparent',
                border: '1px solid var(--app-border)', color: 'var(--app-ink)',
                cursor: 'pointer', display: 'inline-flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 16, transition: 'background .15s',
              }}
            >
              <Ico.cog />
            </button>
            {linksPopupOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                width: 320, background: 'var(--app-surface)',
                border: '1px solid var(--app-border)', borderRadius: 12,
                boxShadow: '0 8px 24px rgba(11,17,47,.12)', padding: 18, zIndex: 200,
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 14 }}>
                  {t('detail.linkSettings')}
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--app-ink2)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                    {t('detail.designLink')}
                  </label>
                  <input
                    type="url"
                    value={linkForm.designLink}
                    onChange={(e) => setLinkForm((prev) => ({ ...prev, designLink: e.target.value }))}
                    placeholder="https://figma.com/..."
                    style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink)', background: 'var(--app-bg)', boxSizing: 'border-box', outline: 'none' }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--app-ink2)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                    {t('detail.documentsLink')}
                  </label>
                  <input
                    type="url"
                    value={linkForm.documentsLink}
                    onChange={(e) => setLinkForm((prev) => ({ ...prev, documentsLink: e.target.value }))}
                    placeholder="https://notion.so/..."
                    style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink)', background: 'var(--app-bg)', boxSizing: 'border-box', outline: 'none' }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--app-ink2)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                    {t('detail.repoLink')}
                  </label>
                  <input
                    type="url"
                    value={linkForm.repoLink}
                    onChange={(e) => setLinkForm((prev) => ({ ...prev, repoLink: e.target.value }))}
                    placeholder="https://github.com/..."
                    style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink)', background: 'var(--app-bg)', boxSizing: 'border-box', outline: 'none' }}
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--app-ink2)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                    {t('detail.meetingLink')}
                  </label>
                  <input
                    type="url"
                    value={linkForm.meetingLink}
                    onChange={(e) => setLinkForm((prev) => ({ ...prev, meetingLink: e.target.value }))}
                    placeholder="https://meet.google.com/..."
                    style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink)', background: 'var(--app-bg)', boxSizing: 'border-box', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button
                    onClick={() => { setLinksPopupOpen(false); setLinkForm({ designLink: p.designLink ?? '', documentsLink: p.documentsLink ?? '', repoLink: p.repoLink ?? '', meetingLink: p.meetingLink ?? '' }) }}
                    style={{ padding: '7px 14px', background: 'transparent', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink)', cursor: 'pointer' }}
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    onClick={handleSaveLinks}
                    disabled={savingLinks}
                    style={{ padding: '7px 14px', background: 'var(--blue-600)', color: '#fff', border: 'none', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: savingLinks ? 'default' : 'pointer', opacity: savingLinks ? 0.6 : 1 }}
                  >
                    {t('common.save')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline card */}
      <Card pad={28} style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 11.5, color: 'var(--app-ink2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{t('dash.currentStage')}</div>
            <div className="fis-display" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: stage.color }}>{t('stage.' + stage.key)}</div>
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
        <StagePipeline stage={idx} t={t} />
      </Card>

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
                    <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', marginTop: 2 }}>{relativeTime(a.createdAt, t)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
              <div style={{ padding: '8px 20px 0', fontSize: 12, color: '#DC2626' }}>{uploadError}</div>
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
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
              <span className="fis-display" style={{ fontSize: 24, fontWeight: 700, color: 'var(--app-ink)', letterSpacing: '-0.02em' }}>${p.paid.toLocaleString()}</span>
              <span style={{ fontSize: 14, color: 'var(--app-ink2)' }}>/ {p.price != null ? '$' + p.price.toLocaleString() : '—'}</span>
            </div>
            <div style={{ height: 6, background: 'var(--ink-100)', borderRadius: 3, overflow: 'hidden', marginBottom: 14 }}>
              <div style={{ height: '100%', width: `${p.price != null ? (p.paid / p.price) * 100 : 0}%`, background: 'linear-gradient(90deg, var(--blue-500), var(--blue-700))', borderRadius: 3 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Ico.check style={{ fontSize: 14, color: 'var(--stage-handover)' }} />
                  <span style={{ color: 'var(--app-ink)' }}>{t('detail.deposit')}</span>
                </div>
                <span style={{ color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{p.price != null ? '$' + (p.price / 2).toLocaleString() : '—'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 14, height: 14, borderRadius: 7, border: '1.5px dashed var(--app-ink3)' }} />
                  <span style={{ color: 'var(--app-ink2)' }}>{t('detail.finalBalance')}</span>
                </div>
                <span style={{ color: 'var(--app-ink2)', fontVariantNumeric: 'tabular-nums' }}>{p.price != null ? '$' + (p.price - p.paid).toLocaleString() : '—'}</span>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginTop: 14 }}>{t('detail.finalNote')}</div>
          </Card>
        </div>
      </div>
    </div>
  )
}
