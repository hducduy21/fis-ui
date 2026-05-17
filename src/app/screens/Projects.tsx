import { useState } from 'react'
import { useNavigate, useParams, Navigate } from 'react-router-dom'
import { Card, StageBadge, Button, Ico, Avatar, StagePipeline } from '../../components/shared'
import { MOCK, STAGES } from '../../data/mock'
import type { TFn } from '../../data/i18n'

export function ScreenProjects({ t }: { t: TFn }) {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const filters = [
    { k: 'all', l: t('projects.filter_all'), n: MOCK.projects.length },
    { k: 'active', l: t('projects.filter_active'), n: MOCK.projects.filter((p) => p.stage < 4).length },
    { k: 'review', l: t('projects.filter_review'), n: 1 },
    { k: 'done', l: t('projects.filter_done'), n: MOCK.projects.filter((p) => p.stage === 4).length },
  ]
  const list = filter === 'active' ? MOCK.projects.filter((p) => p.stage < 4)
    : filter === 'done' ? MOCK.projects.filter((p) => p.stage === 4)
    : filter === 'review' ? [MOCK.projects[0]]
    : MOCK.projects

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1280, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 className="fis-display" style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--app-ink)' }}>{t('projects.title')}</h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--app-ink2)' }}>{t('projects.sub')}</p>
        </div>
        <Button kind="primary" size="md" icon={<Ico.plus />} onClick={() => navigate('/app/projects/new')}>{t('nav.newProject')}</Button>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 18, padding: 4, background: 'var(--ink-100)', borderRadius: 10, width: 'fit-content' }}>
        {filters.map((f) => (
          <button key={f.k} onClick={() => setFilter(f.k)} style={{ padding: '7px 14px', background: filter === f.k ? 'var(--app-surface)' : 'transparent', border: 'none', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, fontWeight: filter === f.k ? 600 : 500, color: filter === f.k ? 'var(--app-ink)' : 'var(--app-ink2)', cursor: 'pointer', boxShadow: filter === f.k ? '0 1px 2px rgba(11,17,47,.06)' : 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {f.l}
            <span style={{ fontSize: 11, color: 'var(--app-ink3)', fontVariantNumeric: 'tabular-nums' }}>{f.n}</span>
          </button>
        ))}
      </div>

      <Card pad={0}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 200px 110px 140px 40px', gap: 16, padding: '12px 20px', borderBottom: '1px solid var(--app-border)', fontSize: 11.5, color: 'var(--app-ink2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>
          <div>{t('projects.col_project')}</div>
          <div>{t('projects.col_stage')}</div>
          <div>{t('projects.col_progress')}</div>
          <div>{t('projects.col_due')}</div>
          <div style={{ textAlign: 'right' }}>{t('projects.col_budget')}</div>
          <div></div>
        </div>
        {list.map((p) => (
          <div key={p.id} onClick={() => navigate(`/app/projects/${p.id}`)} style={{ display: 'grid', gridTemplateColumns: '1fr 140px 200px 110px 140px 40px', gap: 16, padding: '14px 20px', borderBottom: '1px solid var(--app-border)', alignItems: 'center', cursor: 'pointer', transition: 'background .15s' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--ink-50)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: p.cover, flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginTop: 1 }}>{p.id} · {p.type}</div>
              </div>
            </div>
            <div><StageBadge stage={p.stage} size="sm" /></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1, height: 4, background: 'var(--ink-100)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${p.progress}%`, background: STAGES[p.stage].color, borderRadius: 2 }} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right' }}>{p.progress}%</div>
            </div>
            <div style={{ fontSize: 13, color: 'var(--app-ink)', fontWeight: 500 }}>{p.dueDate}</div>
            <div style={{ textAlign: 'right', fontSize: 13, color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>${p.price.toLocaleString()}</div>
            <div style={{ color: 'var(--app-ink3)', display: 'flex', justifyContent: 'flex-end' }}><Ico.more style={{ fontSize: 18 }} /></div>
          </div>
        ))}
      </Card>
    </div>
  )
}

export function ScreenProjectDetail({ t }: { t: TFn }) {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const project = MOCK.projects.find((p) => p.id === id)
  if (!project) return <Navigate to="/app/projects" replace />
  const p = project
  const stage = STAGES[p.stage]
  const activity = p.activity ?? MOCK.projects[0].activity!
  const files = p.files ?? MOCK.projects[0].files!

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1280, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: p.cover, flexShrink: 0, boxShadow: 'var(--shadow-md)' }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 11.5, color: 'var(--app-ink3)', fontFamily: 'var(--font-mono)', letterSpacing: '.05em' }}>{p.id}</span>
              <StageBadge stage={p.stage} size="sm" />
              <span style={{ fontSize: 12, color: 'var(--app-ink2)' }}>· {t('detail.ordered')} {p.ordered}</span>
            </div>
            <h1 className="fis-display" style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--app-ink)' }}>{p.name}</h1>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--app-ink2)' }}>{p.type} · {p.pkg} {t('detail.pkgSuffix')} · ${p.price.toLocaleString()}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button kind="secondary" size="md" icon={<Ico.msg style={{ fontSize: 14 }} />}>{t('common.messageTeam')}</Button>
          <Button kind="primary" size="md" onClick={() => navigate('/app/proposal')} icon={<Ico.arrow style={{ fontSize: 14 }} />}>{t('common.reviewProposal')}</Button>
        </div>
      </div>

      {/* Pipeline card */}
      <Card pad={28} style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 11.5, color: 'var(--app-ink2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{t('dash.currentStage')}</div>
            <div className="fis-display" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: stage.color }}>{stage.label}</div>
            <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginTop: 4 }}>{p.progress}{t('detail.complete')} {p.dueDate}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11.5, color: 'var(--app-ink2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{t('dash.projectLead')}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name={p.lead.name} size={32} hue={p.lead.hue} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{p.lead.name}</div>
                <div style={{ fontSize: 12, color: 'var(--app-ink2)' }}>{p.lead.role}</div>
              </div>
            </div>
          </div>
        </div>
        <StagePipeline stage={p.stage} />
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18 }}>
        {/* Activity */}
        <Card pad={0}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{t('detail.activity')}</h3>
            <span style={{ fontSize: 12, color: 'var(--app-ink2)' }}>{t('common.lastDays')}</span>
          </div>
          <div style={{ padding: '8px 0' }}>
            {activity.map((a, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, padding: '14px 20px', position: 'relative' }}>
                {i < activity.length - 1 && <div style={{ position: 'absolute', left: 33, top: 42, bottom: -14, width: 1, background: 'var(--app-border)' }} />}
                <div style={{ position: 'relative', zIndex: 1 }}><Avatar name={a.who} size={32} hue={a.hue} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, color: 'var(--app-ink)', lineHeight: 1.45 }}>
                    <span style={{ fontWeight: 600 }}>{a.who}</span> <span style={{ color: 'var(--app-ink2)' }}>{a.what}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', marginTop: 2 }}>{a.when}</div>
                  {a.kind === 'request' && (
                    <div style={{ marginTop: 10, padding: '10px 12px', background: 'color-mix(in oklab, var(--blue-600) 6%, var(--app-surface))', border: '1px solid color-mix(in oklab, var(--blue-600) 20%, var(--app-border))', borderRadius: 8, fontSize: 12.5, color: 'var(--app-ink)', display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Ico.spark style={{ fontSize: 14, color: 'var(--blue-600)' }} />
                      <span style={{ flex: 1 }}>{t('detail.v3Ready')}</span>
                      <button onClick={() => navigate('/app/proposal')} style={{ padding: '5px 10px', background: 'var(--blue-600)', color: '#fff', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{t('common.open')}</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Files */}
          <Card pad={0}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{t('detail.filesRefs')}</h3>
              <button style={{ background: 'transparent', border: 'none', color: 'var(--blue-600)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Ico.upload style={{ fontSize: 13 }} /> {t('common.add')}
              </button>
            </div>
            <div style={{ padding: '8px 0' }}>
              {files.map((f, i) => {
                const colors: Record<string, string> = { pdf: '#F43F5E', svg: '#0B5FFF', zip: '#F59E0B', fig: '#7C3AED' }
                const c = colors[f.kind] || '#6B7280'
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 6, background: `color-mix(in oklab, ${c} 14%, transparent)`, color: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase' }}>{f.kind}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--app-ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{f.size}</div>
                    </div>
                    <button style={{ background: 'transparent', border: 'none', color: 'var(--app-ink3)', cursor: 'pointer', padding: 6, borderRadius: 6 }}><Ico.download style={{ fontSize: 14 }} /></button>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Payment */}
          <Card pad={20}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 14 }}>{t('detail.payment')}</h3>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
              <span className="fis-display" style={{ fontSize: 24, fontWeight: 700, color: 'var(--app-ink)', letterSpacing: '-0.02em' }}>${p.paid.toLocaleString()}</span>
              <span style={{ fontSize: 14, color: 'var(--app-ink2)' }}>/ ${p.price.toLocaleString()}</span>
            </div>
            <div style={{ height: 6, background: 'var(--ink-100)', borderRadius: 3, overflow: 'hidden', marginBottom: 14 }}>
              <div style={{ height: '100%', width: `${(p.paid / p.price) * 100}%`, background: 'linear-gradient(90deg, var(--blue-500), var(--blue-700))', borderRadius: 3 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Ico.check style={{ fontSize: 14, color: 'var(--stage-handover)' }} />
                  <span style={{ color: 'var(--app-ink)' }}>{t('detail.deposit')}</span>
                </div>
                <span style={{ color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>${p.paid.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 14, height: 14, borderRadius: 7, border: '1.5px dashed var(--app-ink3)' }} />
                  <span style={{ color: 'var(--app-ink2)' }}>{t('detail.finalBalance')}</span>
                </div>
                <span style={{ color: 'var(--app-ink2)', fontVariantNumeric: 'tabular-nums' }}>${(p.price - p.paid).toLocaleString()}</span>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginTop: 14 }}>{t('detail.finalNote')}</div>
          </Card>
        </div>
      </div>
    </div>
  )
}
