import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Ico } from '../../components/shared'
import type { TFn } from '../../data/i18n'

type Step = 0 | 1 | 2 | 3

const TYPES = [
  { key: 'landing', icon: <Ico.cloud />, label: 'Landing Page', desc: 'Marketing or product page' },
  { key: 'webapp', icon: <Ico.code />, label: 'Web App', desc: 'SaaS dashboard or full product' },
  { key: 'ecomm', icon: <Ico.card />, label: 'E-commerce', desc: 'Online store with cart & checkout' },
  { key: 'portfolio', icon: <Ico.star />, label: 'Portfolio', desc: 'Personal or agency showcase' },
  { key: 'tool', icon: <Ico.wrench />, label: 'Internal Tool', desc: 'Admin panel, ops dashboard, workflow' },
  { key: 'blog', icon: <Ico.doc />, label: 'Blog / CMS', desc: 'Content site with posts & categories' },
  { key: 'api', icon: <Ico.bolt />, label: 'API / Integration', desc: 'Backend API, webhook, or service' },
  { key: 'other', icon: <Ico.spark />, label: 'Something else', desc: 'Describe what you have in mind' },
]

const PKGS = [
  { key: 'starter', price: '$600', label: 'Starter', desc: 'Up to 5 pages, 2 revisions' },
  { key: 'business', price: '$1,200', label: 'Business', desc: 'Up to 12 pages, unlimited revisions' },
  { key: 'custom', price: 'Custom', label: 'Custom', desc: 'Enterprise scope & timeline' },
]

const FEATURES = [
  'Authentication', 'Payments (Stripe)', 'CMS integration', 'SEO optimization',
  'Analytics', 'Multi-language', 'Dark mode', 'Mobile app',
]

const REFS = ['Framer', 'Linear', 'Vercel', 'Stripe', 'Loom', 'Notion']

export function ScreenNewProject({ t: _t }: { t?: TFn }) {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(0)
  const [type, setType] = useState('')
  const [pkg, setPkg] = useState('business')
  const [desc, setDesc] = useState('')
  const [features, setFeatures] = useState<string[]>([])
  const [refs, setRefs] = useState<string[]>([])
  const [name, setName] = useState('')

  const steps = ['Type & Package', 'Describe', 'Features & References', 'Review & Order']

  function toggleFeature(f: string) {
    setFeatures((prev) => prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f])
  }

  function toggleRef(r: string) {
    setRefs((prev) => prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r])
  }

  const chosen = PKGS.find((p) => p.key === pkg)!

  return (
    <div style={{ padding: '32px 36px', maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <button onClick={() => navigate('/app/projects')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--app-ink2)', marginBottom: 16, padding: 0 }}>
          <Ico.arrow style={{ transform: 'rotate(180deg)', fontSize: 14 }} /> Back to projects
        </button>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--app-ink)' }}>New Project</h1>
      </div>

      {/* Stepper */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 36 }}>
        {steps.map((s, i) => {
          const done = i < step
          const active = i === step
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 14,
                  background: done ? 'var(--blue-600)' : active ? 'var(--blue-600)' : 'var(--app-border)',
                  color: done || active ? '#fff' : 'var(--app-ink3)',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700,
                }}>
                  {done ? <Ico.check /> : i + 1}
                </div>
                <span style={{ fontSize: 13, fontWeight: active ? 600 : 500, color: active ? 'var(--app-ink)' : done ? 'var(--blue-600)' : 'var(--app-ink3)' }}>{s}</span>
              </div>
              {i < steps.length - 1 && (
                <div style={{ flex: 1, height: 1, background: done ? 'var(--blue-600)' : 'var(--app-border)', margin: '0 12px' }} />
              )}
            </div>
          )
        })}
      </div>

      {/* Step 0: Type & Package */}
      {step === 0 && (
        <div>
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>Project type</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {TYPES.map((tp) => (
                <button key={tp.key} onClick={() => setType(tp.key)} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
                  background: type === tp.key ? 'var(--blue-50)' : 'var(--app-surface)',
                  border: `1.5px solid ${type === tp.key ? 'var(--blue-600)' : 'var(--app-border)'}`,
                  borderRadius: 12, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                }}>
                  <span style={{ fontSize: 22, color: type === tp.key ? 'var(--blue-600)' : 'var(--app-ink2)' }}>{tp.icon}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{tp.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginTop: 2 }}>{tp.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>Package</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {PKGS.map((p) => (
                <button key={p.key} onClick={() => setPkg(p.key)} style={{
                  display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px',
                  background: pkg === p.key ? 'var(--blue-50)' : 'var(--app-surface)',
                  border: `1.5px solid ${pkg === p.key ? 'var(--blue-600)' : 'var(--app-border)'}`,
                  borderRadius: 12, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                }}>
                  <div style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${pkg === p.key ? 'var(--blue-600)' : 'var(--app-border)'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    {pkg === p.key && <div style={{ width: 10, height: 10, borderRadius: 5, background: 'var(--blue-600)' }} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{p.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--app-ink2)' }}>{p.desc}</div>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: pkg === p.key ? 'var(--blue-600)' : 'var(--app-ink)' }}>{p.price}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Describe */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>Project name</label>
            <input
              value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Yume Studio Rebrand"
              style={{ width: '100%', padding: '12px 14px', background: 'var(--app-surface)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>Describe your project</label>
            <textarea
              value={desc} onChange={(e) => setDesc(e.target.value)}
              placeholder="Tell us about your business, target audience, and what you want to achieve..."
              rows={6}
              style={{ width: '100%', padding: '12px 14px', background: 'var(--app-surface)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>Brand colors <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>(optional)</span></label>
            <input
              placeholder="#0B5FFF, #10B981, #0A0E1A..."
              style={{ width: '100%', padding: '12px 14px', background: 'var(--app-surface)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 10, fontFamily: 'var(--font-mono)', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        </div>
      )}

      {/* Step 2: Features & References */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>Features needed</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {FEATURES.map((f) => (
                <button key={f} onClick={() => toggleFeature(f)} style={{
                  padding: '7px 14px', borderRadius: 8,
                  background: features.includes(f) ? 'var(--blue-600)' : 'var(--app-surface)',
                  color: features.includes(f) ? '#fff' : 'var(--app-ink)',
                  border: `1px solid ${features.includes(f) ? 'var(--blue-600)' : 'var(--app-border)'}`,
                  fontFamily: 'inherit', fontSize: 13, fontWeight: 500, cursor: 'pointer',
                }}>{f}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>Reference sites</div>
            <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginBottom: 12 }}>Select sites whose design style you admire</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {REFS.map((r) => (
                <button key={r} onClick={() => toggleRef(r)} style={{
                  padding: '7px 14px', borderRadius: 8,
                  background: refs.includes(r) ? 'var(--blue-50)' : 'var(--app-surface)',
                  color: refs.includes(r) ? 'var(--blue-700)' : 'var(--app-ink)',
                  border: `1px solid ${refs.includes(r) ? 'var(--blue-600)' : 'var(--app-border)'}`,
                  fontFamily: 'inherit', fontSize: 13, fontWeight: refs.includes(r) ? 600 : 500, cursor: 'pointer',
                }}>{r}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>Upload references <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>(optional)</span></label>
            <div style={{ border: '1.5px dashed var(--app-border)', borderRadius: 12, padding: '28px 20px', textAlign: 'center', background: 'var(--app-surface)', cursor: 'pointer' }}>
              <Ico.upload style={{ fontSize: 22, color: 'var(--app-ink3)', display: 'block', margin: '0 auto 8px' }} />
              <div style={{ fontSize: 13, color: 'var(--app-ink2)' }}>Drag & drop images or <span style={{ color: 'var(--blue-600)', fontWeight: 600 }}>browse</span></div>
              <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', marginTop: 4 }}>PNG, JPG, PDF up to 20MB each</div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card pad={20}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 16 }}>Order summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Project name', value: name || '—' },
                { label: 'Type', value: TYPES.find((t) => t.key === type)?.label || '—' },
                { label: 'Package', value: chosen.label },
                { label: 'Features', value: features.length ? features.join(', ') : 'None selected' },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--app-ink2)' }}>{row.label}</span>
                  <span style={{ color: 'var(--app-ink)', fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{row.value}</span>
                </div>
              ))}
            </div>
            <div style={{ height: 1, background: 'var(--app-border)', margin: '16px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 700, color: 'var(--app-ink)' }}>
              <span>Total</span>
              <span style={{ color: 'var(--blue-600)' }}>{chosen.price}</span>
            </div>
          </Card>
          <Card pad={20}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>Estimated timeline</div>
            <div style={{ display: 'flex', gap: 20 }}>
              {[
                { label: 'Requirements', days: '1–2 days' },
                { label: 'Design', days: '3–5 days' },
                { label: 'Build', days: '7–14 days' },
              ].map((phase) => (
                <div key={phase.label} style={{ flex: 1, padding: '12px 14px', background: 'var(--ink-50)', borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--app-ink3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{phase.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{phase.days}</div>
                </div>
              ))}
            </div>
          </Card>
          <div style={{ fontSize: 12, color: 'var(--app-ink2)', lineHeight: 1.6 }}>
            By placing this order you agree to FIS Studio's <a href="#" style={{ color: 'var(--blue-600)' }}>Terms of Service</a>. A 50% deposit is due to start the project.
          </div>
        </div>
      )}

      {/* Footer nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 36 }}>
        <Button kind="secondary" onClick={() => step === 0 ? navigate('/app/projects') : setStep((s) => (s - 1) as Step)}>
          {step === 0 ? 'Cancel' : 'Back'}
        </Button>
        {step < 3 ? (
          <Button onClick={() => setStep((s) => (s + 1) as Step)} disabled={step === 0 && !type}>
            Continue
          </Button>
        ) : (
          <Button onClick={() => navigate('/app/projects')}>
            <Ico.spark /> Place order
          </Button>
        )}
      </div>
    </div>
  )
}
