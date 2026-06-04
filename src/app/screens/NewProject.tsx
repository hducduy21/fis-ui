import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Ico } from '../../components/shared'
import { projectsApi } from '../../api/projects'
import type { ProjectType, ProjectDomain, ProjectMarket, ProjectComplexity, PackageType, ProjectFeature } from '../../api/types'
import type { TFn } from '../../data/i18n'

type Step = 0 | 1 | 2 | 3

const TYPE_ICONS: Record<string, React.ReactNode> = {
  MARKETING: <Ico.cloud />, ECOMMERCE: <Ico.card />, WEBAPP: <Ico.code />,
  SAAS: <Ico.bolt />, LANDING_PAGE: <Ico.star />, CORPORATE: <Ico.building />,
  PORTFOLIO: <Ico.folder />, MARKETPLACE: <Ico.bag />, NEWS_MEDIA: <Ico.doc />,
  COMMUNITY: <Ico.msg />, EDUCATION_PLATFORM: <Ico.bolt />, BOOKING_PLATFORM: <Ico.cog />,
  REAL_ESTATE: <Ico.home />, EVENT: <Ico.bolt />, NONPROFIT: <Ico.shield />,
  GOVERNMENT: <Ico.shield />, API_BACKEND: <Ico.wrench />, INTERNAL: <Ico.wrench />,
  OTHER: <Ico.spark />,
}

const VISIBLE_TYPES: ProjectType[] = [
  'MARKETING', 'ECOMMERCE', 'WEBAPP', 'SAAS',
  'LANDING_PAGE', 'CORPORATE', 'PORTFOLIO', 'MARKETPLACE',
  'NEWS_MEDIA', 'COMMUNITY', 'EDUCATION_PLATFORM', 'BOOKING_PLATFORM',
  'REAL_ESTATE', 'EVENT', 'API_BACKEND', 'INTERNAL',
  'NONPROFIT', 'GOVERNMENT', 'OTHER',
]

const TYPE_I18N_KEY: Record<ProjectType, string> = {
  SAAS: 'saas', INTERNAL: 'internal', MARKETING: 'marketing', LANDING_PAGE: 'landing_page',
  ECOMMERCE: 'ecom', WEBAPP: 'webapp', CORPORATE: 'corporate', PORTFOLIO: 'portfolio',
  MARKETPLACE: 'marketplace', NEWS_MEDIA: 'news_media', COMMUNITY: 'community',
  EDUCATION_PLATFORM: 'education_platform', BOOKING_PLATFORM: 'booking_platform',
  REAL_ESTATE: 'real_estate', EVENT: 'event', NONPROFIT: 'nonprofit',
  GOVERNMENT: 'government', API_BACKEND: 'api_backend', OTHER: 'other',
}

const DOMAINS: ProjectDomain[] = [
  'HEALTHCARE', 'FINANCE', 'EDUCATION', 'RETAIL', 'TECHNOLOGY',
  'REAL_ESTATE', 'FOOD_BEVERAGE', 'ENTERTAINMENT', 'LOGISTICS', 'OTHER',
]

const MARKETS: ProjectMarket[] = ['B2B', 'B2C', 'B2B2C', 'D2C', 'INTERNAL']
const COMPLEXITIES: ProjectComplexity[] = ['SIMPLE', 'MODERATE', 'COMPLEX', 'ENTERPRISE']

type FeatureGroup = { groupKey: string; features: ProjectFeature[] }
const FEATURE_GROUPS: FeatureGroup[] = [
  {
    groupKey: 'content',
    features: ['CONTACT', 'BLOG', 'CMS', 'FAQ', 'GALLERY', 'TESTIMONIALS', 'COUNTDOWN', 'SEARCH', 'NEWSLETTER'],
  },
  {
    groupKey: 'commerce',
    features: ['SHOP', 'BOOKING', 'PAYMENT', 'SUBSCRIPTION', 'WISHLIST', 'COMPARISON', 'LOYALTY', 'AFFILIATE'],
  },
  {
    groupKey: 'users',
    features: ['AUTH', 'SOCIAL_LOGIN', 'DASHBOARD', 'FORUM', 'REVIEWS', 'LIVE_CHAT', 'CHAT'],
  },
  {
    groupKey: 'media',
    features: ['VIDEO', 'MAP', 'DARK_MODE', 'PWA', 'ACCESSIBILITY'],
  },
  {
    groupKey: 'ops',
    features: ['ANALYTICS', 'PUSH_NOTIFICATION', 'FILE_UPLOAD', 'API_INTEGRATION', 'I18N', 'CAREERS'],
  },
]

const FEATURE_I18N_KEY: Record<ProjectFeature, string> = {
  CONTACT: 'contact', BLOG: 'blog', CMS: 'cms', FAQ: 'faq', GALLERY: 'gallery',
  TESTIMONIALS: 'testimonials', COUNTDOWN: 'countdown', SEARCH: 'search', NEWSLETTER: 'newsletter',
  SHOP: 'shop', BOOKING: 'booking', PAYMENT: 'payment', SUBSCRIPTION: 'subscription',
  WISHLIST: 'wishlist', COMPARISON: 'comparison', LOYALTY: 'loyalty', AFFILIATE: 'affiliate',
  AUTH: 'auth', SOCIAL_LOGIN: 'social_login', DASHBOARD: 'dashboard', FORUM: 'forum',
  REVIEWS: 'reviews', LIVE_CHAT: 'live_chat', CHAT: 'chat',
  VIDEO: 'video', MAP: 'map', DARK_MODE: 'dark_mode', PWA: 'pwa', ACCESSIBILITY: 'accessibility',
  ANALYTICS: 'analytics', PUSH_NOTIFICATION: 'push_notification', FILE_UPLOAD: 'file_upload',
  API_INTEGRATION: 'api_integration', I18N: 'i18n', CAREERS: 'careers',
}

export function ScreenNewProject({ t }: { t: TFn }) {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(0)
  const [type, setType] = useState<ProjectType | ''>('')
  const [domain, setDomain] = useState<ProjectDomain | ''>('')
  const [market, setMarket] = useState<ProjectMarket | ''>('')
  const [pkg, setPkg] = useState<PackageType>('STANDARD')
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [audience, setAudience] = useState('')
  const [targetLaunch, setTargetLaunch] = useState('')
  const [inspirationUrl, setInspirationUrl] = useState('')
  const [currentWebsiteUrl, setCurrentWebsiteUrl] = useState('')
  const [complexity, setComplexity] = useState<ProjectComplexity | ''>('')
  const [features, setFeatures] = useState<ProjectFeature[]>([])
  const [refFiles, setRefFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const PKGS: { key: PackageType; price: string; label: string; desc: string }[] = [
    { key: 'STARTER', price: '$990', label: t('newp.pkgs.starter.l'), desc: `~${t('newp.time.starter')}` },
    { key: 'STANDARD', price: '$1,490', label: t('newp.pkgs.standard.l'), desc: `~${t('newp.time.standard')}` },
    { key: 'PREMIUM', price: '$4,900', label: t('newp.pkgs.premium.l'), desc: `~${t('newp.time.premium')}` },
  ]

  const chosen = PKGS.find((p) => p.key === pkg)!

  function toggleFeature(f: ProjectFeature) {
    setFeatures((prev) => prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f])
  }

  const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'application/pdf']
  const MAX_FILE_SIZE = 20 * 1024 * 1024
  const MAX_FILES = 6

  function addFiles(incoming: FileList | null) {
    if (!incoming) return
    setFileError('')
    const next = [...refFiles]
    for (const file of Array.from(incoming)) {
      if (next.length >= MAX_FILES) { setFileError(`Max ${MAX_FILES} files allowed.`); break }
      if (!ALLOWED_TYPES.includes(file.type)) { setFileError('Only PNG, JPG, and PDF files are allowed.'); continue }
      if (file.size > MAX_FILE_SIZE) { setFileError('Each file must be under 20 MB.'); continue }
      if (!next.find((f) => f.name === file.name && f.size === file.size)) next.push(file)
    }
    setRefFiles(next)
  }

  function removeFile(idx: number) {
    setRefFiles((prev) => prev.filter((_, i) => i !== idx))
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  async function handleSubmit() {
    if (!type || !name || !desc) {
      setError(t('newp_extra.errorRequired'))
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const result = await projectsApi.create(
        {
          name,
          type: type as ProjectType,
          packageType: pkg,
          description: desc,
          ...(domain ? { domain: domain as ProjectDomain } : {}),
          ...(market ? { market: market as ProjectMarket } : {}),
          ...(targetLaunch ? { targetLaunch } : {}),
          ...(audience ? { audience } : {}),
          ...(inspirationUrl ? { inspirationUrl } : {}),
          ...(currentWebsiteUrl ? { currentWebsiteUrl } : {}),
          ...(complexity ? { complexity: complexity as ProjectComplexity } : {}),
          ...(features.length > 0 ? { features } : {}),
        },
        refFiles.length > 0 ? refFiles : undefined,
      )
      if (result.success && result.data) {
        navigate(`/app/projects/${result.data.id}`)
      } else {
        setError(result.message ?? t('newp_extra.errorFailed'))
      }
    } catch {
      setError(t('newp_extra.errorRetry'))
    } finally {
      setSubmitting(false)
    }
  }

  const steps = [t('newp.step1'), t('newp.step2'), t('newp.step3'), t('newp.step4')]

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px', background: 'var(--app-surface)', color: 'var(--app-ink)',
    border: '1px solid var(--app-border)', borderRadius: 10, fontFamily: 'inherit', fontSize: 14,
    outline: 'none', boxSizing: 'border-box',
  }

  return (
    <div style={{ padding: '32px 36px', maxWidth: 720, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <button onClick={() => navigate('/app/projects')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--app-ink2)', marginBottom: 16, padding: 0 }}>
          {t('common.backToProjects')}
        </button>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--app-ink)' }}>{t('newp_extra.heading')}</h1>
      </div>

      {/* Stepper */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 36 }}>
        {steps.map((s, i) => {
          const done = i < step
          const active = i === step
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <div style={{ width: 28, height: 28, borderRadius: 14, background: done ? 'var(--blue-600)' : active ? 'var(--blue-600)' : 'var(--app-border)', color: done || active ? '#fff' : 'var(--app-ink3)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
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
          {/* Project type */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>{t('newp_extra.projectType')}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              {VISIBLE_TYPES.map((tp) => {
                const key = TYPE_I18N_KEY[tp]
                return (
                  <button key={tp} onClick={() => setType(tp)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: type === tp ? 'var(--blue-50)' : 'var(--app-surface)', border: `1.5px solid ${type === tp ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 10, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                    <span style={{ fontSize: 18, color: type === tp ? 'var(--blue-600)' : 'var(--app-ink2)', flexShrink: 0 }}>{TYPE_ICONS[tp]}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', lineHeight: 1.3 }}>{t(`newp.types.${key}.l`)}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--app-ink2)', marginTop: 2, lineHeight: 1.3 }}>{t(`newp.types.${key}.d`)}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Package */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>{t('newp_extra.packageLabel')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {PKGS.map((p) => (
                <button key={p.key} onClick={() => setPkg(p.key)} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', background: pkg === p.key ? 'var(--blue-50)' : 'var(--app-surface)', border: `1.5px solid ${pkg === p.key ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 12, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                  <div style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${pkg === p.key ? 'var(--blue-600)' : 'var(--app-border)'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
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
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>{t('newp.name_l')}</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Yume Studio · Marketing site" style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>{t('newp_extra.describeLabel')}</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={t('newp.desc_l')} rows={5} style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>{t('newp_extra.audienceLabel')} <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>{t('newp_extra.optional')}</span></label>
            <input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder={t('newp.audience_l')} style={inputStyle} />
          </div>

          {/* Domain & Market — two-col row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>{t('newp_extra.domainLabel')} <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>{t('newp_extra.optional')}</span></label>
              <select value={domain} onChange={(e) => setDomain(e.target.value as ProjectDomain | '')} style={{ ...inputStyle, appearance: 'auto' }}>
                <option value="">—</option>
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>{t(`newp_extra.domains.${d}`)}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>{t('newp_extra.marketLabel')} <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>{t('newp_extra.optional')}</span></label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {MARKETS.map((m) => (
                  <button key={m} type="button" onClick={() => setMarket(market === m ? '' : m)} style={{ padding: '7px 12px', borderRadius: 8, background: market === m ? 'var(--blue-600)' : 'var(--app-surface)', color: market === m ? '#fff' : 'var(--app-ink)', border: `1px solid ${market === m ? 'var(--blue-600)' : 'var(--app-border)'}`, fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    {t(`newp_extra.markets.${m}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>{t('newp_extra.launchLabel')} <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>{t('newp_extra.optional')}</span></label>
              <input type="date" value={targetLaunch} onChange={(e) => setTargetLaunch(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 4 }}>{t('newp_extra.currentWebsiteLabel')} <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>{t('newp_extra.optional')}</span></label>
              <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginBottom: 8 }}>{t('newp_extra.currentWebsiteHint')}</div>
              <input type="url" value={currentWebsiteUrl} onChange={(e) => setCurrentWebsiteUrl(e.target.value)} placeholder={t('newp_extra.currentWebsitePh')} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>{t('newp_extra.inspirationLabel')} <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>{t('newp_extra.optional')}</span></label>
              <input type="url" value={inspirationUrl} onChange={(e) => setInspirationUrl(e.target.value)} placeholder={t('newp_extra.inspirationPh')} style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8 }}>{t('newp_extra.complexityLabel')} <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>{t('newp_extra.optional')}</span></label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {COMPLEXITIES.map((c) => (
                  <button key={c} type="button" onClick={() => setComplexity(complexity === c ? '' : c)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, background: complexity === c ? 'var(--blue-50)' : 'var(--app-surface)', border: `1.5px solid ${complexity === c ? 'var(--blue-600)' : 'var(--app-border)'}`, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                    <div style={{ width: 14, height: 14, borderRadius: 7, border: `2px solid ${complexity === c ? 'var(--blue-600)' : 'var(--app-border)'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {complexity === c && <div style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--blue-600)' }} />}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>{t(`newp_extra.complexities.${c}`)}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{t(`newp_extra.complexityDescs.${c}`)}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Features */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 16 }}>{t('newp_extra.featuresNeeded')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {FEATURE_GROUPS.map((group) => (
                <div key={group.groupKey}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--app-ink3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>
                    {t(`newp_extra.featGroup_${group.groupKey}`)}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                    {group.features.map((f) => (
                      <button key={f} onClick={() => toggleFeature(f)} style={{ padding: '6px 12px', borderRadius: 7, background: features.includes(f) ? 'var(--blue-600)' : 'var(--app-surface)', color: features.includes(f) ? '#fff' : 'var(--app-ink)', border: `1px solid ${features.includes(f) ? 'var(--blue-600)' : 'var(--app-border)'}`, fontFamily: 'inherit', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
                        {t(`newp.featuresList.${FEATURE_I18N_KEY[f]}`)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>{t('newp_extra.uploadRefs')}</div>
            <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginBottom: 12 }}>{t('newp_extra.uploadRefsDesc')}</div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".png,.jpg,.jpeg,.pdf"
              style={{ display: 'none' }}
              onChange={(e) => addFiles(e.target.files)}
            />

            {/* Drop zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}
              style={{ border: `1.5px dashed ${dragging ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 12, padding: '28px 20px', textAlign: 'center', background: dragging ? 'var(--blue-50)' : 'var(--app-surface)', cursor: 'pointer', transition: 'border-color .12s, background .12s' }}
            >
              <Ico.upload style={{ fontSize: 22, color: dragging ? 'var(--blue-600)' : 'var(--app-ink3)', display: 'block', margin: '0 auto 8px' }} />
              <div style={{ fontSize: 13, color: 'var(--app-ink2)' }}>
                {t('newp_extra.dragDrop')} <span style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{t('newp_extra.browse')}</span>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', marginTop: 4 }}>{t('newp_extra.dropFormats')} · max {MAX_FILES} files</div>
            </div>

            {/* File error */}
            {fileError && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#DC2626' }}>{fileError}</div>
            )}

            {/* Selected files list */}
            {refFiles.length > 0 && (
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {refFiles.map((file, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 8 }}>
                    <Ico.doc style={{ fontSize: 16, color: 'var(--app-ink3)', flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 13, color: 'var(--app-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                    <span style={{ fontSize: 12, color: 'var(--app-ink3)', flexShrink: 0 }}>{formatSize(file.size)}</span>
                    <button onClick={(e) => { e.stopPropagation(); removeFile(idx) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--app-ink3)', padding: '0 2px', fontSize: 16, lineHeight: 1, flexShrink: 0 }}>
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card pad={20}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 16 }}>{t('newp_extra.orderSummary')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: t('newp.r_name'), value: name || '—' },
                { label: t('newp.r_type'), value: type ? t(`newp.types.${TYPE_I18N_KEY[type as ProjectType]}.l`) : '—' },
                { label: t('newp.r_pkg'), value: chosen.label },
                ...(domain ? [{ label: t('newp_extra.r_domain'), value: t(`newp_extra.domains.${domain}`) }] : []),
                ...(market ? [{ label: t('newp_extra.r_market'), value: t(`newp_extra.markets.${market}`) }] : []),
                { label: t('newp.r_features'), value: features.length ? features.map((f) => t(`newp.featuresList.${FEATURE_I18N_KEY[f]}`)).join(', ') : t('newp_extra.r_noneSelected') },
                ...(targetLaunch ? [{ label: t('newp_extra.r_targetLaunch'), value: targetLaunch }] : []),
                ...(inspirationUrl ? [{ label: t('newp_extra.r_inspiration'), value: inspirationUrl }] : []),
                ...(currentWebsiteUrl ? [{ label: t('newp_extra.r_currentWebsite'), value: currentWebsiteUrl }] : []),
                ...(complexity ? [{ label: t('newp_extra.r_complexity'), value: t(`newp_extra.complexities.${complexity}`) }] : []),
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--app-ink2)' }}>{row.label}</span>
                  <span style={{ color: 'var(--app-ink)', fontWeight: 500, textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' }}>{row.value}</span>
                </div>
              ))}
            </div>
            <div style={{ height: 1, background: 'var(--app-border)', margin: '16px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 700, color: 'var(--app-ink)' }}>
              <span>{t('common.total')}</span>
              <span style={{ color: 'var(--blue-600)' }}>{chosen.price}</span>
            </div>
          </Card>
          <Card pad={20}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>{t('newp_extra.timeline')}</div>
            <div style={{ display: 'flex', gap: 20 }}>
              {[
                { label: t('newp_extra.t_req'), days: `1–2 ${t('newp_extra.days')}` },
                { label: t('newp_extra.t_design'), days: `3–5 ${t('newp_extra.days')}` },
                { label: t('newp_extra.t_build'), days: pkg === 'STARTER' ? t('newp.time.starter') : pkg === 'STANDARD' ? t('newp.time.standard') : t('newp.time.premium') },
              ].map((phase) => (
                <div key={phase.label} style={{ flex: 1, padding: '12px 14px', background: 'var(--ink-50)', borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--app-ink3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{phase.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{phase.days}</div>
                </div>
              ))}
            </div>
          </Card>
          {error && (
            <div style={{ padding: '12px 14px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 8, fontSize: 13, color: '#DC2626' }}>
              {error}
            </div>
          )}
          <div style={{ fontSize: 12, color: 'var(--app-ink2)', lineHeight: 1.6 }}>
            {t('newp_extra.terms')} <a href="#" style={{ color: 'var(--blue-600)' }}>{t('newp_extra.termsLink')}</a>. {t('newp_extra.termsDeposit')}
          </div>
        </div>
      )}

      {/* Footer nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 36 }}>
        <Button kind="secondary" onClick={() => step === 0 ? navigate('/app/projects') : setStep((s) => (s - 1) as Step)}>
          {step === 0 ? t('common.cancel') : t('common.back')}
        </Button>
        {step < 3 ? (
          <Button onClick={() => setStep((s) => (s + 1) as Step)} disabled={step === 0 && !type}>
            {t('common.continue')}
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={submitting}>
            <Ico.spark /> {submitting ? t('newp_extra.placingOrder') : t('newp_extra.placeOrder')}
          </Button>
        )}
      </div>
    </div>
  )
}
