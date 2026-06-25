import { useState, useEffect, useRef } from 'react'
import { Card, StageBadge, Avatar, Ico } from '../../../components/shared'
import { STAGES } from '../../../data/mock'
import { stageIndex, nameHue, adminProjectFlag } from '../../../data/utils'
import { useAsync } from '../../../hooks/useAsync'
import { adminApi } from '../../../api/admin'
import type { ProjectSummaryResponse } from '../../../api/types'
import type { TFn } from '../../../data/i18n'

function Spinner({ t }: { t: TFn }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, color: 'var(--app-ink3)' }}>
      {t('common.loading')}
    </div>
  )
}

const FLAG_COLOR: Record<string, string> = {
  unpriced: 'var(--accent-violet)',
  overdue: 'var(--accent-rose)',
  unpaid: 'var(--stage-signoff)',
}

export function ScreenAdminProjects({ t }: { t: TFn }) {
  const { data: projects, loading, refetch } = useAsync(adminApi.projects)
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [pricePopover, setPricePopover] = useState<string | null>(null)
  const [priceValue, setPriceValue] = useState('')
  const [leadPopover, setLeadPopover] = useState<string | null>(null)
  const [leadValue, setLeadValue] = useState('')
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pricePopover && !leadPopover) return
    function onOutside(e: globalThis.MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPricePopover(null)
        setLeadPopover(null)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [pricePopover, leadPopover])

  const list = projects ?? []
  const active = list.filter((p) => p.status === 'ACTIVE')
  const unpriced = list.filter((p) => p.price == null)
  const flagged = list.filter((p) => adminProjectFlag(p) != null)
  const done = list.filter((p) => p.stage === 'HANDOVER')

  const shown = filter === 'active' ? active
    : filter === 'unpriced' ? unpriced
    : filter === 'attention' ? flagged
    : filter === 'done' ? done
    : list

  const filters = [
    { k: 'all', l: t('admin.projects.filter_all'), n: list.length },
    { k: 'active', l: t('admin.projects.filter_active'), n: active.length },
    { k: 'unpriced', l: t('admin.projects.filter_unpriced'), n: unpriced.length },
    { k: 'attention', l: t('admin.projects.filter_attention'), n: flagged.length },
    { k: 'done', l: t('admin.projects.filter_done'), n: done.length },
  ]

  const cols = 'minmax(0,1fr) 160px 110px minmax(110px,150px) 120px 210px'

  async function handleAdvanceStage(p: ProjectSummaryResponse) {
    if (!window.confirm(t('admin.projects.advanceStageConfirm', { name: p.name }))) return
    setBusyId(p.id)
    try {
      await adminApi.advanceStage(p.id)
      refetch()
    } finally {
      setBusyId(null)
    }
  }

  async function handleSetPrice(p: ProjectSummaryResponse) {
    const price = parseFloat(priceValue)
    if (!Number.isFinite(price) || price <= 0) return
    setBusyId(p.id)
    try {
      await adminApi.setPrice(p.id, price)
      setPricePopover(null)
      setPriceValue('')
      refetch()
    } finally {
      setBusyId(null)
    }
  }

  async function handleAssignLead(p: ProjectSummaryResponse) {
    const leadId = leadValue.trim()
    if (!leadId) return
    setBusyId(p.id)
    try {
      await adminApi.assignLead(p.id, leadId)
      setLeadPopover(null)
      setLeadValue('')
      refetch()
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <Spinner t={t} />

  return (
    <div className="rsp-page">
      <p style={{ margin: '0 0 18px', fontSize: 14, color: 'var(--app-ink2)' }}>{t('admin.projects.sub')}</p>

      <div style={{ display: 'flex', gap: 6, marginBottom: 18, padding: 4, background: 'var(--ink-100)', borderRadius: 10, width: 'fit-content', flexWrap: 'wrap' }}>
        {filters.map((f) => (
          <button key={f.k} onClick={() => setFilter(f.k)} style={{
            padding: '7px 14px', background: filter === f.k ? 'var(--app-surface)' : 'transparent',
            border: 'none', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, fontWeight: filter === f.k ? 600 : 500,
            color: filter === f.k ? 'var(--app-ink)' : 'var(--app-ink2)', cursor: 'pointer',
            boxShadow: filter === f.k ? '0 1px 2px rgba(11,17,47,.06)' : 'none',
            display: 'inline-flex', alignItems: 'center', gap: 6,
          }}>{f.l}<span style={{ fontSize: 11, color: 'var(--app-ink3)', fontVariantNumeric: 'tabular-nums' }}>{f.n}</span></button>
        ))}
      </div>

      <Card pad={0}>
        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <div style={{ minWidth: 880 }}>
        <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 16, padding: '12px 20px', borderBottom: '1px solid var(--app-border)', fontSize: 11.5, color: 'var(--app-ink2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>
          <div>{t('admin.projects.col_project')}</div>
          <div>{t('admin.projects.col_stage')}</div>
          <div>{t('admin.projects.col_progress')}</div>
          <div style={{ textAlign: 'right' }}>{t('admin.projects.col_budget')}</div>
          <div></div>
          <div>{t('admin.projects.col_actions')}</div>
        </div>
        {shown.length === 0 && (
          <div style={{ padding: '40px 20px', textAlign: 'center', fontSize: 14, color: 'var(--app-ink3)' }}>{t('admin.projects.noProjects')}</div>
        )}
        {shown.map((p) => {
          const idx = stageIndex(p.stage)
          const flag = adminProjectFlag(p)
          const isBusy = busyId === p.id
          return (
            <div key={p.id} style={{ display: 'grid', gridTemplateColumns: cols, gap: 16, padding: '14px 20px', borderBottom: '1px solid var(--app-border)', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                {flag && <span title={t('admin.flag.' + flag)} style={{ width: 8, height: 8, borderRadius: 4, background: FLAG_COLOR[flag], flexShrink: 0 }} />}
                <Avatar name={p.customerName} size={32} hue={nameHue(p.customerName)} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.customerName} · {p.code}</div>
                </div>
              </div>
              <div><StageBadge stage={idx} size="sm" t={t} /></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, height: 4, background: 'var(--ink-100)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${p.progress}%`, background: STAGES[idx].color, borderRadius: 2 }} />
                </div>
                <div style={{ fontSize: 12, color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums', minWidth: 30, textAlign: 'right' }}>{p.progress}%</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, color: 'var(--app-ink)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{p.price != null ? '$' + p.price.toLocaleString() : t('admin.projects.pending')}</div>
                {p.price != null && <div style={{ fontSize: 11, color: p.paid >= p.price ? 'var(--stage-handover)' : 'var(--app-ink2)', marginTop: 1, fontVariantNumeric: 'tabular-nums' }}>${p.paid.toLocaleString()}</div>}
              </div>
              <div style={{ fontSize: 12, color: 'var(--app-ink2)' }}>{p.leadName ?? '—'}</div>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }} ref={(pricePopover === p.id || leadPopover === p.id) ? popoverRef : undefined}>
                {p.price == null ? (
                  <button
                    disabled={isBusy}
                    onClick={() => { setPricePopover(pricePopover === p.id ? null : p.id); setLeadPopover(null); setPriceValue('') }}
                    style={{ padding: '5px 10px', background: 'var(--blue-600)', border: 'none', borderRadius: 6, fontFamily: 'inherit', fontSize: 12, color: '#fff', cursor: isBusy ? 'default' : 'pointer', opacity: isBusy ? 0.6 : 1 }}
                  >{t('admin.projects.setPrice')}</button>
                ) : p.stage !== 'HANDOVER' ? (
                  <button
                    disabled={isBusy}
                    onClick={() => handleAdvanceStage(p)}
                    style={{ padding: '5px 10px', background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 6, fontFamily: 'inherit', fontSize: 12, color: 'var(--app-ink)', cursor: isBusy ? 'default' : 'pointer', opacity: isBusy ? 0.6 : 1, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >{isBusy ? '…' : t('admin.projects.advanceStage')} <Ico.arrow style={{ fontSize: 11 }} /></button>
                ) : null}
                <button
                  disabled={isBusy}
                  title={t('admin.projects.assignLead')}
                  onClick={() => { setLeadPopover(leadPopover === p.id ? null : p.id); setPricePopover(null); setLeadValue('') }}
                  style={{ width: 30, height: 30, flexShrink: 0, background: 'transparent', border: '1px solid var(--app-border)', borderRadius: 6, color: 'var(--app-ink2)', cursor: isBusy ? 'default' : 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ico.users style={{ fontSize: 13 }} />
                </button>

                {pricePopover === p.id && (
                  <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 240, background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 12, boxShadow: '0 8px 24px rgba(11,17,47,.12)', padding: 16, zIndex: 200, textAlign: 'left' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 10 }}>{t('admin.projects.setPriceTitle')}</div>
                    <input
                      type="number" min="0" step="0.01" autoFocus
                      value={priceValue}
                      onChange={(e) => setPriceValue(e.target.value)}
                      placeholder={t('admin.projects.setPricePlaceholder')}
                      style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink)', background: 'var(--app-bg)', boxSizing: 'border-box', outline: 'none', marginBottom: 12 }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      <button onClick={() => setPricePopover(null)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 12.5, color: 'var(--app-ink)', cursor: 'pointer' }}>{t('admin.projects.cancel')}</button>
                      <button onClick={() => handleSetPrice(p)} disabled={isBusy} style={{ padding: '6px 12px', background: 'var(--blue-600)', color: '#fff', border: 'none', borderRadius: 7, fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, cursor: isBusy ? 'default' : 'pointer', opacity: isBusy ? 0.6 : 1 }}>{t('admin.projects.save')}</button>
                    </div>
                  </div>
                )}

                {leadPopover === p.id && (
                  <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 240, background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 12, boxShadow: '0 8px 24px rgba(11,17,47,.12)', padding: 16, zIndex: 200, textAlign: 'left' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 10 }}>{t('admin.projects.assignLeadTitle')}</div>
                    <input
                      type="text" autoFocus
                      value={leadValue}
                      onChange={(e) => setLeadValue(e.target.value)}
                      placeholder={t('admin.projects.assignLeadPlaceholder')}
                      style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink)', background: 'var(--app-bg)', boxSizing: 'border-box', outline: 'none', marginBottom: 12 }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      <button onClick={() => setLeadPopover(null)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 12.5, color: 'var(--app-ink)', cursor: 'pointer' }}>{t('admin.projects.cancel')}</button>
                      <button onClick={() => handleAssignLead(p)} disabled={isBusy} style={{ padding: '6px 12px', background: 'var(--blue-600)', color: '#fff', border: 'none', borderRadius: 7, fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, cursor: isBusy ? 'default' : 'pointer', opacity: isBusy ? 0.6 : 1 }}>{t('admin.projects.save')}</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
        </div>
        </div>
      </Card>
    </div>
  )
}
