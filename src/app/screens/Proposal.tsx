import { useState } from 'react'
import { Button, Ico, Avatar, StagePipeline } from '../../components/shared'
import { MOCK } from '../../data/mock'

const VERSIONS = [
  { v: 'v2.1', label: 'Latest', date: 'Today 14:32', active: true },
  { v: 'v2.0', label: '', date: 'Yesterday', active: false },
  { v: 'v1.3', label: '', date: 'Apr 28', active: false },
]

const PINS = [
  { id: 1, x: 24, y: 20, note: 'Hero headline needs stronger CTA wording', author: 'Linh Pham', resolved: false },
  { id: 2, x: 60, y: 45, note: 'Move the pricing section above the fold', author: 'FIS Team', resolved: true },
  { id: 3, x: 75, y: 70, note: 'Footer links need legal pages', author: 'Linh Pham', resolved: false },
]

const THREAD = [
  { who: 'FIS Team', hue: 220, text: "Here's the v2 design. We increased white space and added a new hero layout based on your brief. Let us know what you think!", time: 'Today 14:32' },
  { who: 'Linh Pham', hue: 40, text: "Love the hero section! The card stack feels premium. I've added a few pins with feedback.", time: 'Today 15:10' },
  { who: 'FIS Team', hue: 220, text: "Thanks for the pins! We'll address #1 and #3 in the next revision. Does the color palette feel right to you?", time: 'Today 15:44' },
]

export function ScreenProposal() {
  const [activePin, setActivePin] = useState<number | null>(null)
  const [showRevise, setShowRevise] = useState(false)
  const [approved, setApproved] = useState(false)
  const [msg, setMsg] = useState('')
  const p = MOCK.projects[0]

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - var(--app-topbar-h))', overflow: 'hidden' }}>
      {/* Main preview */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Toolbar */}
        <div style={{ height: 52, borderBottom: '1px solid var(--app-border)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', flexShrink: 0, background: 'var(--app-surface)' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>{p.name}</div>
          <div style={{ width: 1, height: 20, background: 'var(--app-border)' }} />
          <StagePipeline stage={p.stage} compact />
          <div style={{ flex: 1 }} />
          {/* Version selector */}
          <div style={{ display: 'flex', gap: 2, padding: 3, background: 'var(--ink-50)', borderRadius: 8 }}>
            {VERSIONS.map((v) => (
              <button key={v.v} style={{
                padding: '4px 10px', borderRadius: 6, border: 'none',
                background: v.active ? 'var(--app-surface)' : 'transparent',
                fontFamily: 'inherit', fontSize: 12, fontWeight: v.active ? 600 : 500,
                color: v.active ? 'var(--app-ink)' : 'var(--app-ink2)', cursor: 'pointer',
                boxShadow: v.active ? '0 1px 2px rgba(11,17,47,.06)' : 'none',
              }}>{v.v} {v.label && <span style={{ fontSize: 10, color: 'var(--blue-600)' }}>{v.label}</span>}</button>
            ))}
          </div>
          <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 8, fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', color: 'var(--app-ink)' }}>
            <Ico.download style={{ fontSize: 14 }} /> Export
          </button>
        </div>

        {/* Browser mock preview */}
        <div style={{ flex: 1, overflow: 'auto', background: 'var(--ink-100)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 28 }}>
          <div style={{ width: '100%', maxWidth: 900, borderRadius: 12, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,.25)', position: 'relative' }}>
            {/* Browser chrome */}
            <div style={{ background: '#2D3748', height: 40, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 12 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
                  <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
                ))}
              </div>
              <div style={{ flex: 1, background: '#1A202C', borderRadius: 6, height: 24, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 11, color: '#718096' }}>
                preview.fis.studio/{p.name.toLowerCase().replace(/\s/g, '-')}
              </div>
            </div>
            {/* Simulated page content */}
            <div style={{ background: '#fff', position: 'relative', minHeight: 540 }}>
              {/* Hero area */}
              <div style={{ background: 'linear-gradient(135deg, #03174A 0%, #0B5FFF 60%, #06B6D4 100%)', padding: '60px 48px' }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.15, maxWidth: 480, marginBottom: 16 }}>Build the product your customers will love</div>
                <div style={{ fontSize: 15, color: 'rgba(255,255,255,.75)', maxWidth: 380, marginBottom: 28 }}>Yume Studio — premium crafted web experiences for modern brands</div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ padding: '12px 24px', background: '#fff', color: '#0B5FFF', borderRadius: 10, fontSize: 14, fontWeight: 700 }}>Get started</div>
                  <div style={{ padding: '12px 24px', background: 'rgba(255,255,255,.12)', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600 }}>See work</div>
                </div>
              </div>
              {/* Nav */}
              <div style={{ padding: '20px 48px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: '#0A0E1A' }}>Yume Studio</div>
                <div style={{ display: 'flex', gap: 24, fontSize: 13, color: '#6B7280' }}>
                  {['Work', 'Services', 'Pricing', 'Contact'].map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
              {/* Features row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: '#f3f4f6' }}>
                {[
                  { icon: '⚡', title: 'Fast delivery', desc: '2-week turnaround on most projects' },
                  { icon: '✦', title: 'Premium design', desc: 'Every detail thoughtfully crafted' },
                  { icon: '🔒', title: 'Trusted process', desc: 'Transparent milestones & payments' },
                ].map((card) => (
                  <div key={card.title} style={{ padding: '32px 28px', background: '#fff' }}>
                    <div style={{ fontSize: 24, marginBottom: 10 }}>{card.icon}</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#0A0E1A', marginBottom: 6 }}>{card.title}</div>
                    <div style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.5 }}>{card.desc}</div>
                  </div>
                ))}
              </div>

              {/* Annotation pins */}
              {PINS.filter((pin) => !pin.resolved).map((pin) => (
                <div key={pin.id} onClick={() => setActivePin(activePin === pin.id ? null : pin.id)}
                  style={{ position: 'absolute', top: `${pin.y}%`, left: `${pin.x}%`, cursor: 'pointer', zIndex: 10 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: 12, background: 'var(--accent-amber)',
                    color: '#fff', fontSize: 11, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,.3)',
                  }}>{pin.id}</div>
                  {activePin === pin.id && (
                    <div style={{ position: 'absolute', left: 28, top: 0, width: 220, background: '#fff', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,.15)', padding: '12px 14px', zIndex: 20, border: '1px solid var(--app-border)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>{pin.author}</div>
                      <div style={{ fontSize: 12, color: 'var(--app-ink2)', lineHeight: 1.5 }}>{pin.note}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Approve / Revise bar */}
        {!approved ? (
          <div style={{ height: 64, borderTop: '1px solid var(--app-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', background: 'var(--app-surface)', flexShrink: 0 }}>
            <div style={{ fontSize: 13, color: 'var(--app-ink2)' }}>
              <strong style={{ color: 'var(--app-ink)' }}>v2.1</strong> · 2 open pins · Waiting for your approval
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Button kind="secondary" onClick={() => setShowRevise(true)}>Request revisions</Button>
              <Button onClick={() => setApproved(true)}><Ico.check /> Approve design</Button>
            </div>
          </div>
        ) : (
          <div style={{ height: 64, borderTop: '1px solid var(--app-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: '#ECFDF5', flexShrink: 0 }}>
            <Ico.check style={{ color: '#10B981', fontSize: 18 }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#10B981' }}>Design approved — FIS Team has been notified and will start building!</span>
          </div>
        )}
      </div>

      {/* Right panel: thread + pins */}
      <div style={{ width: 320, borderLeft: '1px solid var(--app-border)', display: 'flex', flexDirection: 'column', background: 'var(--app-surface)', flexShrink: 0 }}>
        {/* Pins summary */}
        <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--app-border)' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 10 }}>Feedback pins</div>
          {PINS.map((pin) => (
            <div key={pin.id} onClick={() => setActivePin(activePin === pin.id ? null : pin.id)} style={{
              display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 10px', borderRadius: 8,
              background: activePin === pin.id ? 'var(--blue-50)' : 'transparent', cursor: 'pointer', marginBottom: 2,
            }}>
              <div style={{ width: 20, height: 20, borderRadius: 10, background: pin.resolved ? '#10B981' : 'var(--accent-amber)', color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{pin.id}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, color: 'var(--app-ink)', lineHeight: 1.4 }}>{pin.note}</div>
                <div style={{ fontSize: 11, color: 'var(--app-ink3)', marginTop: 3 }}>{pin.resolved ? '✓ Resolved' : pin.author}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Conversation thread */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink3)', textTransform: 'uppercase', letterSpacing: '.06em' }}>Comments</div>
          {THREAD.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Avatar name={msg.who} size={28} hue={msg.hue} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink)' }}>{msg.who}</span>
                  <span style={{ fontSize: 11, color: 'var(--app-ink3)' }}>{msg.time}</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--app-ink2)', lineHeight: 1.6, background: 'var(--ink-50)', padding: '8px 12px', borderRadius: '0 10px 10px 10px' }}>{msg.text}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Reply box */}
        <div style={{ padding: '12px 14px', borderTop: '1px solid var(--app-border)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <textarea
              value={msg} onChange={(e) => setMsg(e.target.value)}
              placeholder="Add a comment..."
              rows={2}
              style={{ flex: 1, padding: '8px 12px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 8, fontFamily: 'inherit', fontSize: 12.5, outline: 'none', resize: 'none' }}
            />
            <button onClick={() => setMsg('')} style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--blue-600)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
              <Ico.arrow />
            </button>
          </div>
        </div>
      </div>

      {/* Revise modal */}
      {showRevise && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={() => setShowRevise(false)}>
          <div style={{ background: 'var(--app-surface)', borderRadius: 16, padding: 28, width: 480, boxShadow: '0 24px 80px rgba(0,0,0,.25)' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700, color: 'var(--app-ink)' }}>Request revisions</h2>
            <textarea
              placeholder="Describe what you'd like changed..."
              rows={5}
              style={{ width: '100%', padding: '12px 14px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, outline: 'none', resize: 'none', boxSizing: 'border-box' }}
            />
            <div style={{ display: 'flex', gap: 10, marginTop: 16, justifyContent: 'flex-end' }}>
              <Button kind="secondary" onClick={() => setShowRevise(false)}>Cancel</Button>
              <Button onClick={() => setShowRevise(false)}>Send revision request</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
