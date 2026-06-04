import { useNavigate } from 'react-router-dom'
import { Card, Avatar, StageBadge, StagePipeline, Button, Ico } from '../../components/shared'
import { STAGES } from '../../data/mock'
import { useAsync } from '../../hooks/useAsync'
import { projectsApi } from '../../api/projects'
import { notificationsApi } from '../../api/notifications'
import { stageIndex, COVER_BY_TYPE, getTypeLabel, getPkgLabel, nameHue, relativeTime, formatDate } from '../../data/utils'
import { useAuth } from '../../auth/AuthContext'
import type { TFn } from '../../data/i18n'

function Spinner({ t }: { t: TFn }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 60, color: 'var(--app-ink3)' }}>
      {t('common.loading')}
    </div>
  )
}

export function ScreenDashboard({ t }: { t: TFn }) {
  const navigate = useNavigate()
  const { session } = useAuth()
  const firstName = session?.fullName?.split(' ')[0] ?? ''

  const { data: projects, loading: loadingProjects } = useAsync(projectsApi.list)
  const { data: notifications, loading: loadingNotifs } = useAsync(notificationsApi.list)

  const featuredId = projects?.[0]?.id ?? 0
  const { data: featuredDetail } = useAsync(() => projectsApi.get(featuredId), [featuredId])

  if (loadingProjects || loadingNotifs) return <Spinner t={t} />

  const projectList = projects ?? []
  const notifList = notifications ?? []

  const active = projectList.filter((p) => p.status === 'ACTIVE')
  const totalSpent = projectList.reduce((a, p) => a + p.paid, 0)
  const totalBudget = projectList.reduce((a, p) => a + p.price, 0)
  const featuredProject = projectList[0]

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  const stats = [
    { label: t('dash.stat_active'), value: active.length, sub: t('dash.stat_active_sub', { n: projectList.length }) },
    { label: t('dash.stat_progress'), value: featuredProject ? `${featuredProject.progress}%` : '—', sub: featuredProject?.name ?? '—' },
    { label: t('dash.stat_budget'), value: `$${totalSpent.toLocaleString()}`, sub: t('dash.stat_budget_sub', { n: `$${totalBudget.toLocaleString()}` }) },
    { label: t('dash.stat_avg'), value: '8 days', sub: t('dash.stat_avg_sub') },
  ]

  if (!featuredProject) {
    return (
      <div style={{ padding: '28px 32px', maxWidth: 1280, margin: '0 auto' }}>
        <h1 className="fis-display" style={{ margin: 0, fontSize: 32, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--app-ink)' }}>
          {t('dash.greeting')}, {firstName}.
        </h1>
        <p style={{ margin: '12px 0 24px', fontSize: 15, color: 'var(--app-ink2)' }}>{t('common.noProjectsYet')}</p>
        <Button kind="primary" size="md" icon={<Ico.plus />} onClick={() => navigate('/app/projects/new')}>{t('nav.newProject')}</Button>
      </div>
    )
  }

  const featuredStageIdx = stageIndex(featuredProject.stage)
  const recentActivity = featuredDetail?.recentActivity ?? []

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1280, margin: '0 auto' }}>
      {/* Greeting */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24 }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 4, fontWeight: 500 }}>{today}</div>
          <h1 className="fis-display" style={{ margin: 0, fontSize: 32, fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--app-ink)' }}>
            {t('dash.greeting')}, {firstName}.
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--app-ink2)' }}>
            {featuredProject.name} {t('dash.summary')} <span style={{ color: STAGES[featuredStageIdx].color, fontWeight: 600 }}>{t('stage.' + STAGES[featuredStageIdx].key)}</span> — {featuredProject.progress}{t('detail.complete')} {formatDate(featuredProject.dueDate)}.
          </p>
        </div>
        <Button kind="primary" size="md" icon={<Ico.plus />} onClick={() => navigate('/app/projects/new')}>{t('nav.newProject')}</Button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {stats.map((s, i) => (
          <Card key={i} pad={18}>
            <div style={{ fontSize: 12, color: 'var(--app-ink2)', fontWeight: 500, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.06em' }}>{s.label}</div>
            <div className="fis-display" style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--app-ink)', lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginTop: 6 }}>{s.sub}</div>
          </Card>
        ))}
      </div>

      {/* Featured project */}
      <Card pad={0} style={{ marginBottom: 24, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px' }}>
          <div style={{ padding: '24px 28px', borderRight: '1px solid var(--app-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: 11.5, color: 'var(--app-ink3)', fontFamily: 'var(--font-mono)', letterSpacing: '.05em' }}>{featuredProject.code}</span>
                  <StageBadge stage={featuredStageIdx} size="sm" t={t} />
                </div>
                <h2 className="fis-display" style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--app-ink)' }}>{featuredProject.name}</h2>
                <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginTop: 4 }}>{getTypeLabel(featuredProject.type, t)} · {getPkgLabel(featuredProject.packageType, t)} {t('detail.pkgSuffix')}</div>
              </div>
              <button onClick={() => navigate(`/app/projects/${featuredProject.id}`)} style={{ padding: '8px 14px', background: 'transparent', border: '1px solid var(--app-border)', borderRadius: 8, color: 'var(--app-ink)', fontFamily: 'inherit', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {t('common.openProject')} <Ico.arrow style={{ fontSize: 13 }} />
              </button>
            </div>
            <div style={{ padding: '20px 0' }}>
              <StagePipeline stage={featuredStageIdx} t={t} />
            </div>
            <div style={{ marginTop: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink2)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.06em' }}>{t('dash.recentActivity')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {recentActivity.slice(0, 3).map((a, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={a.actorName} size={26} hue={nameHue(a.actorName)} />
                    <div style={{ flex: 1, fontSize: 13.5, color: 'var(--app-ink)' }}>
                      <span style={{ fontWeight: 600 }}>{a.actorName}</span> <span style={{ color: 'var(--app-ink2)' }}>{a.action}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--app-ink3)' }}>{relativeTime(a.createdAt, t)}</div>
                  </div>
                ))}
                {recentActivity.length === 0 && (
                  <div style={{ fontSize: 13, color: 'var(--app-ink3)' }}>{t('common.noActivity')}</div>
                )}
              </div>
            </div>
          </div>

          {/* Side panel */}
          <div style={{ padding: '24px 24px', display: 'flex', flexDirection: 'column', gap: 18, background: 'var(--ink-50)' }}>
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', fontWeight: 500, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.06em' }}>{t('common.estHandover')}</div>
              <div className="fis-display" style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--app-ink)' }}>{formatDate(featuredProject.dueDate)}</div>
              <div style={{ fontSize: 12, color: 'var(--stage-handover)', marginTop: 4, fontWeight: 500 }}>● {t('common.onTrack')}</div>
            </div>
            <div className="divider" />
            {featuredProject.leadName && (
              <>
                <div>
                  <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', fontWeight: 500, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.06em' }}>{t('dash.projectLead')}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={featuredProject.leadName} size={36} hue={nameHue(featuredProject.leadName)} />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--app-ink)' }}>{featuredProject.leadName}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{t('common.projectLeadRole')}</div>
                    </div>
                  </div>
                  <button style={{ marginTop: 12, width: '100%', padding: '8px 12px', background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 8, color: 'var(--app-ink)', fontFamily: 'inherit', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Ico.msg style={{ fontSize: 13 }} /> {t('dash.messageLead', { name: featuredProject.leadName.split(' ')[0] })}
                  </button>
                </div>
                <div className="divider" />
              </>
            )}
            <div style={{ padding: '14px 16px', borderRadius: 10, background: 'color-mix(in oklab, var(--blue-600) 8%, var(--app-surface))', border: '1px solid color-mix(in oklab, var(--blue-600) 25%, var(--app-border))' }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--blue-600)', marginBottom: 4, letterSpacing: '-0.005em' }}>{t('dash.nextAction')}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 8, letterSpacing: '-0.01em' }}>{t('dash.reviewV3')}</div>
              <button onClick={() => navigate(`/app/proposal?projectId=${featuredProject.id}`)} style={{ padding: '7px 12px', background: 'linear-gradient(180deg, #2E5CFF, #0B5FFF)', color: '#fff', border: 'none', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {t('dash.reviewBtn')} <Ico.arrow style={{ fontSize: 12 }} />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Other projects */}
      {projectList.length > 1 && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--app-ink)', letterSpacing: '-0.01em' }}>{t('dash.otherProjects')}</h3>
            <button onClick={() => navigate('/app/projects')} style={{ background: 'transparent', border: 'none', color: 'var(--blue-600)', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {t('common.viewAll')} <Ico.arrow style={{ fontSize: 12 }} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 32 }}>
            {projectList.slice(1).map((p) => {
              const idx = stageIndex(p.stage)
              const cover = COVER_BY_TYPE[p.type]
              return (
                <Card key={p.id} pad={0} onClick={() => navigate(`/app/projects/${p.id}`)} style={{ overflow: 'hidden' }}>
                  <div style={{ height: 80, background: cover, position: 'relative' }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,.15))' }} />
                    <div style={{ position: 'absolute', top: 12, left: 14, right: 14, display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,.85)', fontFamily: 'var(--font-mono)', letterSpacing: '.05em' }}>{p.code}</span>
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,.95)', fontWeight: 600, padding: '2px 8px', background: 'rgba(0,0,0,.25)', borderRadius: 999, backdropFilter: 'blur(8px)' }}>{getPkgLabel(p.packageType, t)}</span>
                    </div>
                  </div>
                  <div style={{ padding: '16px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--app-ink)', letterSpacing: '-0.01em' }}>{p.name}</h4>
                        <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginTop: 2 }}>{getTypeLabel(p.type, t)}</div>
                      </div>
                      <StageBadge stage={idx} size="sm" t={t} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                      <div style={{ flex: 1, height: 6, background: 'var(--ink-100)', borderRadius: 3, overflow: 'hidden', position: 'relative' }}>
                        <div style={{ position: 'absolute', inset: 0, width: `${p.progress}%`, background: STAGES[idx].color, borderRadius: 3 }} />
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink)', fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right' }}>{p.progress}%</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, fontSize: 12, color: 'var(--app-ink2)' }}>
                      <span>{formatDate(p.dueDate)}</span>
                      <span>${p.paid.toLocaleString()} / ${p.price.toLocaleString()}</span>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {/* Bottom 2-col */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 14 }}>
        <Card pad={0}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{t('dash.recentUpdates')}</h3>
            <button onClick={() => navigate('/app/notifications')} style={{ background: 'transparent', border: 'none', color: 'var(--blue-600)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{t('common.seeAll')}</button>
          </div>
          <div>
            {notifList.slice(0, 3).map((n, i) => (
              <div key={n.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 20px', borderBottom: i < 2 ? '1px solid var(--app-border)' : 'none', background: !n.read ? 'rgba(11,95,255,.02)' : 'transparent' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: n.kind === 'DESIGN' ? 'color-mix(in oklab, var(--stage-design) 14%, transparent)' : n.kind === 'PAYMENT' ? 'color-mix(in oklab, var(--stage-handover) 14%, transparent)' : n.kind === 'UPLOAD' ? 'color-mix(in oklab, var(--stage-requirements) 14%, transparent)' : 'var(--ink-100)', color: n.kind === 'DESIGN' ? 'var(--stage-design)' : n.kind === 'PAYMENT' ? 'var(--stage-handover)' : n.kind === 'UPLOAD' ? 'var(--stage-requirements)' : 'var(--app-ink2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {n.kind === 'DESIGN' ? <Ico.doc style={{ fontSize: 15 }} /> : n.kind === 'PAYMENT' ? <Ico.card style={{ fontSize: 15 }} /> : n.kind === 'UPLOAD' ? <Ico.upload style={{ fontSize: 15 }} /> : <Ico.spark style={{ fontSize: 15 }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--app-ink)', letterSpacing: '-0.005em' }}>{n.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--app-ink2)', marginTop: 2, lineHeight: 1.45 }}>{n.body}</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', flexShrink: 0 }}>{relativeTime(n.createdAt, t)}</div>
              </div>
            ))}
            {notifList.length === 0 && (
              <div style={{ padding: '24px 20px', fontSize: 13, color: 'var(--app-ink3)', textAlign: 'center' }}>{t('common.noNotifications')}</div>
            )}
          </div>
        </Card>

        <Card pad={0}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{t('dash.upcomingPayment')}</h3>
            <button onClick={() => navigate('/app/payments')} style={{ background: 'transparent', border: 'none', color: 'var(--blue-600)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{t('common.details')}</button>
          </div>
          <div style={{ padding: '18px 20px' }}>
            {featuredProject.paid < featuredProject.price ? (
              <>
                <div style={{ fontSize: 12, color: 'var(--app-ink2)', fontWeight: 500, marginBottom: 6 }}>{t('dash.finalBalance', { p: featuredProject.name })}</div>
                <div className="fis-display" style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--app-ink)', lineHeight: 1 }}>
                  ${(featuredProject.price - featuredProject.paid).toLocaleString()}<span style={{ fontSize: 18, color: 'var(--app-ink3)', fontWeight: 500 }}>.00</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginTop: 8 }}>{t('dash.dueAfterAcceptance', { d: formatDate(featuredProject.dueDate) })}</div>
              </>
            ) : (
              <div style={{ fontSize: 14, color: 'var(--app-ink2)', textAlign: 'center', padding: '12px 0' }}>{t('common.allPaid')}</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
