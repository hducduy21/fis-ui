import { useState, useRef } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { Button, Ico } from '../../components/shared'
import { FeaturePicker } from '../../components/FeaturePicker'
import { projectsApi } from '../../api/projects'
import type { ProjectType, ProjectTimeline } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { BUDGET_MAX, cleanFeatures, isBudgetOutOfRange, localizeProjectFieldErrors, maxLengthOf, projectFieldErrors, stepOfField } from '../../data/projectLimits'
import { isEntityPositionTooLong } from '../../data/entityPosition'
import { isValidPhone } from '../../data/utils'
import { PROJECT_CURRENCIES, amountToInput, formatMoneyInput, invalidAmountKey, parseMoneyInput, type ProjectCurrency } from '../../data/money'
import { currencyErrorText } from '../../data/currencyErrors'
import { ENTITY_TYPE_KEYS, TIMELINE_KEYS, CONTRACT_KEYS, type EntityTypeKey, type TimelineKey, type ContractKey } from '../../data/projectOptions'
import { isValidEmail } from '../../data/authRules'

type Step = 0 | 1 | 2 | 3

const TYPE_ICONS: Record<ProjectType, React.ReactNode> = {
  WEBSITE: <Ico.cloud />,
  TOOLS: <Ico.wrench />,
  BOT: <Ico.msg />,
  SHEET_APP: <Ico.doc />,
  MOBILE_APP: <Ico.bolt />,
  OTHER: <Ico.spark />,
}

const VISIBLE_TYPES: ProjectType[] = ['WEBSITE', 'TOOLS', 'BOT', 'SHEET_APP', 'MOBILE_APP', 'OTHER']

const TYPE_I18N_KEY: Record<ProjectType, string> = {
  WEBSITE: 'website', TOOLS: 'tools', BOT: 'bot',
  SHEET_APP: 'sheet_app', MOBILE_APP: 'mobile_app', OTHER: 'other',
}


const PHONE_PREFIXES = [
  { code: '+84', label: '🇻🇳 +84' },
  { code: '+1',  label: '🇺🇸 +1'  },
  { code: '+65', label: '🇸🇬 +65' },
  { code: '+44', label: '🇬🇧 +44' },
  { code: '+61', label: '🇦🇺 +61' },
  { code: '+81', label: '🇯🇵 +81' },
  { code: '+82', label: '🇰🇷 +82' },
  { code: '+66', label: '🇹🇭 +66' },
  { code: '+86', label: '🇨🇳 +86' },
  { code: '+33', label: '🇫🇷 +33' },
  { code: '+49', label: '🇩🇪 +49' },
]

export function ScreenNewProject({ t }: { t: TFn }) {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(0)
  const [stepError, setStepError] = useState('')

  // Step 0 — entity
  const [entityType, setEntityType] = useState<EntityTypeKey | ''>('')
  const [entityName, setEntityName] = useState('')
  const [entityAddress, setEntityAddress] = useState('')
  const [phonePrefix, setPhonePrefix] = useState('+84')
  const [entityPhone, setEntityPhone] = useState('')
  const [entityEmail, setEntityEmail] = useState('')
  const [entityTaxId, setEntityTaxId] = useState('')
  const [entityTimezone, setEntityTimezone] = useState('')
  const [entityUserPosition, setEntityUserPosition] = useState('')

  // Step 1 — general info
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [timeline, setTimeline] = useState<TimelineKey | ''>('')
  const [type, setType] = useState<ProjectType | ''>('')
  const [budget, setBudget] = useState('')
  const [currency, setCurrency] = useState<ProjectCurrency>('VND')
  const [showDetails, setShowDetails] = useState(false)

  // Step 2 — detailed (skippable)
  const [currentWebsiteUrl, setCurrentWebsiteUrl] = useState('')
  const [styleDescription, setStyleDescription] = useState('')
  const [styleReferenceUrl, setStyleReferenceUrl] = useState('')
  const [features, setFeatures] = useState<string[]>([])
  const [expectedUsers, setExpectedUsers] = useState('')
  const [refFiles, setRefFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Step 3 — collab
  const [contractType, setContractType] = useState<ContractKey | ''>('')
  const [nda, setNda] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  /** Localized server `fieldErrors` by field key, shown under their input (BUG-062). */
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})

  const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'application/pdf']
  const MAX_FILE_SIZE = 20 * 1024 * 1024
  const MAX_FILES = 6

  function addFiles(incoming: FileList | null) {
    if (!incoming) return
    setFileError('')
    const next = [...refFiles]
    for (const file of Array.from(incoming)) {
      if (next.length >= MAX_FILES) { setFileError(t('newp_extra.fileMaxError', { n: MAX_FILES })); break }
      if (file.size === 0) { setFileError(t('newp_extra.fileEmptyError')); continue }
      if (!ALLOWED_TYPES.includes(file.type)) { setFileError(t('newp_extra.fileTypeError')); continue }
      if (file.size > MAX_FILE_SIZE) { setFileError(t('newp_extra.fileSizeError')); continue }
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

  function validateStep(s: Step): string {
    if (s === 0) {
      if (!entityType) return t('newp_extra.errorEntityType')
      if (!entityName.trim()) return t('newp_extra.errorEntityName')
      if (!entityPhone.trim()) return t('newp_extra.errorEntityPhone')
      if (!isValidPhone(entityPhone)) return t('common.invalidPhone')
      if (isEntityPositionTooLong(entityUserPosition)) return t('newp_extra.entityPositionTooLong')
    }
    if (s === 1) {
      if (!name.trim()) return t('newp_extra.errorRequired')
      if (!desc.trim()) return t('newp_extra.errorRequired')
      if (!timeline) return t('newp_extra.errorTimeline')
      if (!type) return t('newp_extra.errorProductType')
    }
    if (s === 3) {
      if (!contractType) return t('newp_extra.errorContractType')
    }
    return ''
  }

  /** Client checks shown under their field, like the server `fieldErrors`. */
  function invalidFields(s: Step): Record<string, string> {
    const out: Record<string, string> = {}
    if (s === 0 && entityEmail && !isValidEmail(entityEmail)) out.entityEmail = t('projectErrors.field.entityEmail')
    if (s === 1 && !name.trim()) out.name = t('projectErrors.field.name')
    if (s === 1 && Number.isNaN(parseMoneyInput(budget, currency)))
      out.budget = t(invalidAmountKey(currency))
    return out
  }

  function goNext() {
    const invalid = invalidFields(step)
    if (Object.keys(invalid).length > 0) setServerErrors((prev) => ({ ...prev, ...invalid }))
    const err = validateStep(step) || (Object.keys(invalid).length > 0 ? t('projectErrors.summary') : '')
    if (err) { setStepError(err); return }
    setStepError('')
    setStep((s) => (s + 1) as Step)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goBack() {
    setStepError('')
    if (step === 0) navigate('/app/projects')
    else {
      setStep((s) => (s - 1) as Step)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  /** VND has no decimals, so those of a valid amount are dropped when switching to it. */
  function budgetIn(next: ProjectCurrency): string {
    const amount = parseMoneyInput(budget, currency)
    if (next === 'VND' && amount !== undefined && !Number.isNaN(amount))
      return amountToInput(Math.trunc(amount))
    return formatMoneyInput(budget, next)
  }

  async function handleSubmit() {
    const err = validateStep(3)
    if (err) { setStepError(err); return }
    if (isBudgetOutOfRange(parseMoneyInput(budget, currency))) { setStepError(t('newp_extra.budgetOutOfRange', { max: BUDGET_MAX.toLocaleString('en-US') })); return }
    if (!name || !desc || !type) { setError(t('newp_extra.errorMissingRequired')); return }
    setSubmitting(true)
    setError('')
    try {
      const parsedBudget = parseMoneyInput(budget, currency)
      const result = await projectsApi.create(
        {
          name,
          type: type as ProjectType,
          description: desc,
          ...(parsedBudget ? { budget: parsedBudget } : {}),
          budgetCurrency: currency,
          ...(currentWebsiteUrl ? { currentWebsiteUrl } : {}),
          ...(cleanFeatures(features).length > 0 ? { features: cleanFeatures(features) } : {}),
          entityType,
          entityName,
          ...(entityAddress ? { entityAddress } : {}),
          entityPhone: entityPhone ? `${phonePrefix}${entityPhone}` : '',
          ...(entityEmail ? { entityEmail } : {}),
          ...(entityTaxId ? { entityTaxId } : {}),
          ...(entityTimezone ? { entityTimezone } : {}),
          ...(entityUserPosition.trim() ? { entityUserPosition: entityUserPosition.trim() } : {}),
          ...(timeline ? { timeline: timeline as ProjectTimeline } : {}),
          ...(styleDescription ? { styleDescription } : {}),
          ...(styleReferenceUrl ? { styleReferenceUrl } : {}),
          ...(expectedUsers ? { expectedUsers } : {}),
          ...(contractType ? { contractType: contractType as 'FIXED_PRICE' | 'TIME_MATERIAL' | 'RETAINER' } : {}),
          nda,
        },
        refFiles.length > 0 ? refFiles : undefined,
      )
      if (result.success && result.data) {
        navigate(`/app/projects/${result.data.id}`)
      } else {
        setError(currencyErrorText(result.message, t) ?? result.message ?? t('newp_extra.errorFailed'))
      }
    } catch (err) {
      const fieldErrors = projectFieldErrors(err)
      const fieldKeys = Object.keys(fieldErrors)
      if (fieldKeys.length > 0) {
        // BUG-062: localized message under each field (never the raw backend text), a summary,
        // and back to the step of the first failing field.
        const localized = localizeProjectFieldErrors(fieldErrors, t)
        setServerErrors(localized)
        setStepError(t('projectErrors.summary'))
        if (Object.keys(localized).some((k) => stepOfField(k) === 2)) setShowDetails(true)
        setStep(Math.min(...fieldKeys.map(stepOfField)) as Step)
      } else {
        const message = axios.isAxiosError<{ message?: string }>(err) ? err.response?.data?.message : undefined
        setError(currencyErrorText(message, t) ?? t('newp_extra.errorRetry'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const shownPositionError = isEntityPositionTooLong(entityUserPosition) ? t('newp_extra.entityPositionTooLong') : serverErrors.entityUserPosition ?? ''

  /** Editing a field drops its server error. */
  const clearServerError = (field: string) =>
    setServerErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })

  const errId = (field: string) => `newp-err-${field}`
  /** id + aria-invalid/aria-describedby for the control of `field` (label it with `htmlFor={`newp-${field}`}`). */
  const fieldProps = (field: string) => ({
    id: `newp-${field}`,
    'aria-invalid': serverErrors[field] ? true : undefined,
    'aria-describedby': serverErrors[field] ? errId(field) : undefined,
  })
  /** aria for a group of option buttons (no single input). */
  const groupProps = (field: string) => ({
    role: 'group',
    'aria-labelledby': `newp-label-${field}`,
    'aria-describedby': serverErrors[field] ? errId(field) : undefined,
  })
  const fieldError = (field: string) =>
    serverErrors[field] ? (
      <div id={errId(field)} className="mt-1.5 text-[12.5px] text-red-600">{serverErrors[field]}</div>
    ) : null

  const steps = [t('newp.step1'), t('newp.step2'), t('newp.step3'), t('newp.step4')]

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px', background: 'var(--app-surface)', color: 'var(--app-ink)',
    border: '1px solid var(--app-border)', borderRadius: 10, fontFamily: 'inherit', fontSize: 14,
    outline: 'none', boxSizing: 'border-box',
  }

  const sectionLabel: React.CSSProperties = {
    fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 8,
  }

  const req = <span style={{ color: '#ef4444' }}> *</span>
  const ifAny = <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}> {t('newp_extra.ifAny')}</span>

  return (
    <div style={{ padding: '32px 36px', maxWidth: 760, margin: '0 auto' }}>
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
                <div style={{ width: 28, height: 28, borderRadius: 14, background: done || active ? 'var(--blue-600)' : 'var(--app-border)', color: done || active ? '#fff' : 'var(--app-ink3)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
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

      {/* ── Step 0: Entity ──────────────────────────────────────────────────── */}
      {step === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div>
            <div id="newp-label-entityType" style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 4 }}>
              {t('newp_extra.entityTypeQ')}
            </div>
            <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 16 }}>
              {t('newp_extra.entityTypeSub')}
            </div>
            <div {...groupProps('entityType')} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              {ENTITY_TYPE_KEYS.map((key) => (
                <button key={key} type="button" aria-pressed={entityType === key} onClick={() => { setEntityType(key); clearServerError('entityType') }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, padding: '12px 14px', background: entityType === key ? 'var(--blue-50)' : 'var(--app-surface)', border: `1.5px solid ${entityType === key ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 10, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>{t(`newp_extra.entityTypes.${key}.l`)}</span>
                  <span style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{t(`newp_extra.entityTypes.${key}.d`)}</span>
                </button>
              ))}
            </div>
            {fieldError('entityType')}
          </div>

          {entityType && (
            <div style={{ borderTop: '1px solid var(--app-border)', paddingTop: 24 }}>
              <div style={{ display: 'flex', gap: 10, padding: '12px 16px', background: 'rgba(59,130,246,.06)', border: '1px solid rgba(59,130,246,.2)', borderRadius: 10, marginBottom: 24 }}>
                <Ico.shield style={{ fontSize: 16, color: 'var(--blue-600)', flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 13, color: 'var(--app-ink2)', lineHeight: 1.6 }}>
                  {t('newp_extra.legalBanner')}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label htmlFor="newp-entityName" style={sectionLabel}>
                    {t('newp_extra.entityNameLabel')} ({t(`newp_extra.entityTypes.${entityType}.of`)}){req}
                  </label>
                  <input {...fieldProps('entityName')} value={entityName} maxLength={maxLengthOf('entityName')} onChange={(e) => { setEntityName(e.target.value); clearServerError('entityName') }}
                    placeholder={t(`newp_extra.entityTypes.${entityType}.namePh`)} style={inputStyle} />
                  {fieldError('entityName')}
                </div>
                <div>
                  <label htmlFor="entity-position" style={sectionLabel}>{t('newp_extra.entityPositionLabel')}{ifAny}</label>
                  <input id="entity-position" value={entityUserPosition}
                    placeholder={t('newp_extra.entityPositionPlaceholder')}
                    onChange={(e) => { setEntityUserPosition(e.target.value); clearServerError('entityUserPosition'); setStepError('') }}
                    aria-invalid={!!shownPositionError} aria-describedby={shownPositionError ? 'entity-position-error' : undefined}
                    style={inputStyle} />
                  {shownPositionError && <div id="entity-position-error" role="alert" className="mt-1.5 text-[12.5px] text-red-600">{shownPositionError}</div>}
                </div>
                <div>
                  <label htmlFor="newp-entityAddress" style={sectionLabel}>
                    {t('newp_extra.entityAddressLabel')} ({t(`newp_extra.entityTypes.${entityType}.of`)}){ifAny}
                  </label>
                  <input {...fieldProps('entityAddress')} value={entityAddress} maxLength={maxLengthOf('entityAddress')} onChange={(e) => { setEntityAddress(e.target.value); clearServerError('entityAddress') }}
                    placeholder="vd. 123 Nguyễn Huệ, Q1, TP.HCM" style={inputStyle} />
                  {fieldError('entityAddress')}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label htmlFor="newp-entityPhone" style={sectionLabel}>{t('newp_extra.entityPhoneLabel')}{req}</label>
                    <div style={{ display: 'flex', border: '1px solid var(--app-border)', borderRadius: 10, overflow: 'hidden', background: 'var(--app-surface)' }}>
                      <select
                        value={phonePrefix}
                        aria-label={t('projectErrors.phonePrefix')}
                        onChange={(e) => { setPhonePrefix(e.target.value); clearServerError('entityPhone') }}
                        style={{ padding: '12px 6px 12px 12px', background: 'var(--app-bg)', border: 'none', borderRight: '1px solid var(--app-border)', fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink)', outline: 'none', cursor: 'pointer', flexShrink: 0 }}
                      >
                        {PHONE_PREFIXES.map((p) => (
                          <option key={p.code} value={p.code}>{p.label}</option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        {...fieldProps('entityPhone')}
                        value={entityPhone}
                        maxLength={(maxLengthOf('entityPhone') ?? 20) - phonePrefix.length}
                        onChange={(e) => { setEntityPhone(e.target.value); clearServerError('entityPhone') }}
                        placeholder="901 234 567"
                        style={{ flex: 1, padding: '12px 14px', background: 'transparent', border: 'none', fontFamily: 'inherit', fontSize: 14, color: 'var(--app-ink)', outline: 'none', minWidth: 0 }}
                      />
                    </div>
                    {fieldError('entityPhone')}
                  </div>
                  <div>
                    <label htmlFor="newp-entityEmail" style={sectionLabel}>{t('newp_extra.entityEmailLabel')}{ifAny}</label>
                    <input type="email" {...fieldProps('entityEmail')} value={entityEmail} maxLength={maxLengthOf('entityEmail')} onChange={(e) => { setEntityEmail(e.target.value); clearServerError('entityEmail') }}
                      placeholder="vd. lien@congty.com" style={inputStyle} />
                    {fieldError('entityEmail')}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label htmlFor="newp-entityTaxId" style={sectionLabel}>{t('newp_extra.entityTaxLabel')}{ifAny}</label>
                    <input {...fieldProps('entityTaxId')} value={entityTaxId} maxLength={maxLengthOf('entityTaxId')} onChange={(e) => { setEntityTaxId(e.target.value); clearServerError('entityTaxId') }}
                      placeholder="vd. 0123456789" style={inputStyle} />
                    {fieldError('entityTaxId')}
                  </div>
                  <div>
                    <label htmlFor="newp-entityTimezone" style={sectionLabel}>
                      {t('newp_extra.entityTimezoneLabel')}{' '}
                      <span style={{ color: 'var(--app-ink3)', fontWeight: 400 }}>{t('newp_extra.entityTimezoneHint')}</span>
                    </label>
                    <input {...fieldProps('entityTimezone')} value={entityTimezone} maxLength={maxLengthOf('entityTimezone')} onChange={(e) => { setEntityTimezone(e.target.value); clearServerError('entityTimezone') }}
                      placeholder="vd. UTC+8 (Singapore)" style={inputStyle} />
                    {fieldError('entityTimezone')}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Step 1: General project info ────────────────────────────────────── */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: -8 }}>
            {t('newp_extra.step1Title')}
          </div>

          <div>
            <label htmlFor="newp-name" style={sectionLabel}>{t('newp.name_l')}{req}</label>
            <input {...fieldProps('name')} value={name} maxLength={maxLengthOf('name')} onChange={(e) => { setName(e.target.value); clearServerError('name') }}
              placeholder="vd. Website bán hàng Orivo Studio" style={inputStyle} />
            {fieldError('name')}
          </div>

          <div>
            <label htmlFor="newp-description" style={sectionLabel}>{t('newp_extra.describeLabel')}{req}</label>
            <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginBottom: 8 }}>
              {t('newp_extra.descHint')}
            </div>
            <textarea {...fieldProps('description')} value={desc} maxLength={maxLengthOf('description')} onChange={(e) => { setDesc(e.target.value); clearServerError('description') }}
              placeholder={t('newp_extra.descPh')} rows={5} style={{ ...inputStyle, resize: 'vertical' }} />
            {fieldError('description')}
          </div>

          <div>
            <div id="newp-label-timeline" style={sectionLabel}>{t('newp_extra.timelineLabel')}{req}</div>
            <div {...groupProps('timeline')} style={{ display: 'flex', gap: 10 }}>
              {TIMELINE_KEYS.map((tl) => (
                <button key={tl} type="button" aria-pressed={timeline === tl} onClick={() => { setTimeline(tl); clearServerError('timeline') }}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, padding: '12px 14px', background: timeline === tl ? 'var(--blue-50)' : 'var(--app-surface)', border: `1.5px solid ${timeline === tl ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 10, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>{t(`newp_extra.timelines.${tl}.l`)}</span>
                  <span style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{t(`newp_extra.timelines.${tl}.d`)}</span>
                </button>
              ))}
            </div>
            {fieldError('timeline')}
            {timeline === 'URGENT' && (
              <div style={{ marginTop: 10, padding: '10px 12px', background: 'rgba(245,158,11,.1)', border: '1px solid rgba(245,158,11,.4)', borderRadius: 8, fontSize: 12.5, color: 'var(--app-ink)', lineHeight: 1.45 }}>
                ⚠ {t('newp_extra.timelineUrgentWarn')}
              </div>
            )}
          </div>

          <div>
            <div id="newp-label-type" style={sectionLabel}>{t('newp_extra.productTypeLabel')}{req}</div>
            <div {...groupProps('type')} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {VISIBLE_TYPES.map((tp) => {
                const key = TYPE_I18N_KEY[tp]
                return (
                  <button key={tp} type="button" aria-pressed={type === tp} onClick={() => { setType(tp); clearServerError('type') }}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: type === tp ? 'var(--blue-50)' : 'var(--app-surface)', border: `1.5px solid ${type === tp ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 10, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                    <span style={{ fontSize: 20, color: type === tp ? 'var(--blue-600)' : 'var(--app-ink2)', flexShrink: 0 }}>{TYPE_ICONS[tp]}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', lineHeight: 1.3 }}>{t(`newp.types.${key}.l`)}</div>
                      <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginTop: 2, lineHeight: 1.4 }}>{t(`newp.types.${key}.d`)}</div>
                    </div>
                  </button>
                )
              })}
            </div>
            {fieldError('type')}
          </div>

          <div>
            <label htmlFor="newp-budget" style={sectionLabel}>{t('newp_extra.budgetLabel')}{ifAny}</label>
            <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginBottom: 8 }}>{t('newp_extra.budgetHint')}</div>
            <div style={{ display: 'flex', gap: 10 }}>
              <input type="text" inputMode="decimal" value={budget}
                {...fieldProps('budget')}
                aria-label={t('newp_extra.budgetLabel')}
                onChange={(e) => { setBudget(formatMoneyInput(e.target.value, currency, budget)); clearServerError('budget') }}
                placeholder={currency === 'VND' ? t('newp_extra.budgetPh') : t('money.usdPlaceholder')} style={{ ...inputStyle, flex: 1 }} />
              <select value={currency} aria-label={t('money.currency')}
                aria-invalid={serverErrors.budgetCurrency ? true : undefined}
                aria-describedby={serverErrors.budgetCurrency ? errId('budgetCurrency') : undefined}
                onChange={(e) => {
                  clearServerError('budgetCurrency')
                  const next = e.target.value as ProjectCurrency
                  setCurrency(next)
                  setBudget(budgetIn(next))
                }}
                className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--blue-600)"
                style={{ ...inputStyle, width: 'auto', flex: 'none', fontWeight: 600, appearance: 'auto', outline: undefined }}>
                {PROJECT_CURRENCIES.map((code) => <option key={code} value={code}>{code}</option>)}
              </select>
            </div>
            {fieldError('budget')}
            {fieldError('budgetCurrency')}
          </div>
        </div>
      )}

      {/* ── Step 2: Detailed info (skippable) ──────────────────────────────── */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 10 }}>
              {t('newp_extra.step2Title')}
            </div>
            <div style={{ display: 'flex', gap: 10, padding: '12px 16px', background: 'rgba(99,102,241,.06)', border: '1px solid rgba(99,102,241,.2)', borderRadius: 10 }}>
              <Ico.spark style={{ fontSize: 15, color: 'var(--blue-600)', flexShrink: 0, marginTop: 1 }} />
              <div style={{ fontSize: 13, color: 'var(--app-ink2)', lineHeight: 1.6 }}>
                {t('newp_extra.step2SkipNote')}
              </div>
            </div>
          </div>

          <button type="button" onClick={() => setShowDetails((v) => !v)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, width: '100%', padding: '12px 16px', background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 600, color: 'var(--app-ink)', textAlign: 'left' }}>
            <span>{showDetails ? t('newp_extra.detailsHide') : t('newp_extra.detailsShow')}</span>
            <span style={{ color: 'var(--app-ink3)', transform: showDetails ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}>▾</span>
          </button>

          {showDetails && (
            <>
              <div>
                <label htmlFor="newp-currentWebsiteUrl" style={sectionLabel}>{t('newp_extra.currentWebsiteLabel2')}{ifAny}</label>
                <input type="url" {...fieldProps('currentWebsiteUrl')} value={currentWebsiteUrl} maxLength={maxLengthOf('currentWebsiteUrl')} onChange={(e) => { setCurrentWebsiteUrl(e.target.value); clearServerError('currentWebsiteUrl') }}
                  placeholder={t('newp_extra.currentWebsitePh')} style={inputStyle} />
                {fieldError('currentWebsiteUrl')}
              </div>

              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>
                  {t('newp_extra.styleTitle')}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label htmlFor="newp-styleDescription" style={{ ...sectionLabel, fontWeight: 500 }}>{t('newp_extra.styleDescLabel')}{ifAny}</label>
                    <textarea {...fieldProps('styleDescription')} value={styleDescription} maxLength={maxLengthOf('styleDescription')} onChange={(e) => { setStyleDescription(e.target.value); clearServerError('styleDescription') }}
                      placeholder={t('newp_extra.styleDescPh')} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
                    {fieldError('styleDescription')}
                  </div>
                  <div>
                    <label htmlFor="newp-styleReferenceUrl" style={{ ...sectionLabel, fontWeight: 500 }}>{t('newp_extra.styleRefLabel')}{ifAny}</label>
                    <input type="url" {...fieldProps('styleReferenceUrl')} value={styleReferenceUrl} maxLength={maxLengthOf('styleReferenceUrl')} onChange={(e) => { setStyleReferenceUrl(e.target.value); clearServerError('styleReferenceUrl') }}
                      placeholder={t('newp_extra.inspirationPh')} style={inputStyle} />
                    {fieldError('styleReferenceUrl')}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="newp-features" style={sectionLabel}>{t('newp_extra.featuresNeeded')}{ifAny}</label>
                <FeaturePicker value={features} onChange={(next) => { setFeatures(next); clearServerError('features') }} t={t}
                  inputId="newp-features" errorId={serverErrors.features ? errId('features') : undefined} />
                {fieldError('features')}
              </div>

              <div>
                <label htmlFor="newp-expectedUsers" style={sectionLabel}>{t('newp_extra.expectedUsersLabel')}{ifAny}</label>
                <input {...fieldProps('expectedUsers')} value={expectedUsers} maxLength={maxLengthOf('expectedUsers')} onChange={(e) => { setExpectedUsers(e.target.value); clearServerError('expectedUsers') }}
                  placeholder={t('newp_extra.expectedUsersPh')} style={inputStyle} />
                {fieldError('expectedUsers')}
              </div>

              <div>
                <label style={sectionLabel}>{t('newp_extra.uploadLabel')}{ifAny}</label>
                <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginBottom: 12 }}>{t('newp_extra.uploadHint')}</div>
                <input ref={fileInputRef} type="file" multiple accept=".png,.jpg,.jpeg,.pdf"
                  style={{ display: 'none' }} onChange={(e) => addFiles(e.target.files)} />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}
                  style={{ border: `1.5px dashed ${dragging ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 12, padding: '24px 20px', textAlign: 'center', background: dragging ? 'var(--blue-50)' : 'var(--app-surface)', cursor: 'pointer', transition: 'border-color .12s, background .12s' }}>
                  <Ico.upload style={{ fontSize: 22, color: dragging ? 'var(--blue-600)' : 'var(--app-ink3)', display: 'block', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: 13, color: 'var(--app-ink2)' }}>
                    {t('newp_extra.dragDropText')} <span style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{t('newp_extra.browseText')}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--app-ink3)', marginTop: 4 }}>{t('newp_extra.dropFormats')}</div>
                </div>
                {fileError && <div style={{ marginTop: 8, fontSize: 12, color: '#DC2626' }}>{fileError}</div>}
                {refFiles.length > 0 && (
                  <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {refFiles.map((file, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 8 }}>
                        <Ico.doc style={{ fontSize: 16, color: 'var(--app-ink3)', flexShrink: 0 }} />
                        <span style={{ flex: 1, fontSize: 13, color: 'var(--app-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                        <span style={{ fontSize: 12, color: 'var(--app-ink3)', flexShrink: 0 }}>{formatSize(file.size)}</span>
                        <button onClick={(e) => { e.stopPropagation(); removeFile(idx) }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--app-ink3)', padding: '0 2px', fontSize: 18, lineHeight: 1, flexShrink: 0 }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Step 3: Collab ──────────────────────────────────────────────────── */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: -8 }}>
            {t('newp_extra.step3Title')}
          </div>

          <div>
            <div id="newp-label-contractType" style={sectionLabel}>{t('newp_extra.contractTypeLabel')}{req}</div>
            <div {...groupProps('contractType')} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {CONTRACT_KEYS.map((ck) => {
                const disabled = ck !== 'FIXED_PRICE'
                const selected = contractType === ck
                const badge = t(`newp_extra.contracts.${ck}.badge`)
                return (
                  <button key={ck} type="button"
                    aria-pressed={selected}
                    onClick={() => { if (!disabled) { setContractType(ck); clearServerError('contractType') } }}
                    disabled={disabled}
                    style={{ display: 'flex', gap: 14, padding: '16px 18px', background: disabled ? 'var(--app-bg)' : selected ? 'var(--blue-50)' : 'var(--app-surface)', border: `1.5px solid ${selected ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 12, cursor: disabled ? 'not-allowed' : 'pointer', textAlign: 'left', fontFamily: 'inherit', opacity: disabled ? 0.45 : 1, transition: 'border-color .12s, background .12s' }}>
                    <div style={{ width: 18, height: 18, borderRadius: 9, border: `2px solid ${selected ? 'var(--blue-600)' : 'var(--app-border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                      {selected && <div style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--blue-600)' }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--app-ink)' }}>{t(`newp_extra.contracts.${ck}.l`)}</span>
                        <span style={{ fontSize: 12, color: 'var(--app-ink3)' }}>— {t(`newp_extra.contracts.${ck}.sublabel`)}</span>
                        {badge && (
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', background: 'var(--blue-600)', color: '#fff', borderRadius: 20, textTransform: 'uppercase', letterSpacing: '.04em' }}>{badge}</span>
                        )}
                        {disabled && (
                          <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', background: 'var(--app-border)', color: 'var(--app-ink3)', borderRadius: 20, textTransform: 'uppercase', letterSpacing: '.04em' }}>Coming soon</span>
                        )}
                      </div>
                      <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--app-ink2)', lineHeight: 1.5 }}>
                        {t(`newp_extra.contracts.${ck}.desc`)}
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', fontSize: 12.5, color: 'var(--app-ink2)' }}>
                          <span style={{ color: '#16a34a', fontWeight: 700, flexShrink: 0 }}>✅</span>
                          {t(`newp_extra.contracts.${ck}.pro`)}
                        </div>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', fontSize: 12.5, color: 'var(--app-ink2)' }}>
                          <span style={{ color: '#dc2626', fontWeight: 700, flexShrink: 0 }}>❌</span>
                          {t(`newp_extra.contracts.${ck}.con`)}
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--app-ink3)' }}>
                        <strong>{t('newp_extra.suitableLabel')}</strong> {t(`newp_extra.contracts.${ck}.suitable`)}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
            {fieldError('contractType')}
          </div>

          <div style={{ borderTop: '1px solid var(--app-border)', paddingTop: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>
              {t('newp_extra.ndaTitle')}
            </div>
            <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 14, lineHeight: 1.5 }}>
              {t('newp_extra.ndaDesc')}
            </div>
            <button type="button" onClick={() => setNda((v) => !v)}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: nda ? 'var(--blue-50)' : 'var(--app-surface)', border: `1.5px solid ${nda ? 'var(--blue-600)' : 'var(--app-border)'}`, borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', width: '100%', textAlign: 'left' }}>
              <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${nda ? 'var(--blue-600)' : 'var(--app-border)'}`, background: nda ? 'var(--blue-600)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all .12s' }}>
                {nda && <Ico.check style={{ fontSize: 12, color: '#fff' }} />}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>{t('newp_extra.ndaCheckLabel')}</div>
                <div style={{ fontSize: 12, color: 'var(--app-ink3)' }}>{t('newp_extra.ndaCheckDesc')}</div>
              </div>
            </button>
          </div>

          {error && (
            <div role="alert" style={{ padding: '12px 14px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 8, fontSize: 13, color: '#DC2626' }}>
              {error}
            </div>
          )}

          <div style={{ fontSize: 12, color: 'var(--app-ink2)', lineHeight: 1.6 }}>
            {t('newp_extra.terms')} <a href="#" style={{ color: 'var(--blue-600)' }}>{t('newp_extra.termsLink')}</a>. {t('newp_extra.termsDeposit')}
          </div>
        </div>
      )}

      {/* Step-level error */}
      {stepError && (
        <div role="alert" style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 8, fontSize: 13, color: '#DC2626', whiteSpace: 'pre-line' }}>
          {stepError}
        </div>
      )}

      {/* Footer nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 36 }}>
        <Button kind="secondary" onClick={goBack}>
          {step === 0 ? t('common.cancel') : t('common.back')}
        </Button>
        <div style={{ display: 'flex', gap: 10 }}>
          {step === 2 && (
            <Button kind="secondary" onClick={() => { setStepError(''); setStep(3); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
              {t('newp_extra.skipStep')}
            </Button>
          )}
          {step < 3 ? (
            <Button onClick={goNext} disabled={step === 0 && !entityType}>
              {t('common.continue')}
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={submitting}>
              <Ico.spark /> {submitting ? t('newp_extra.placingOrder') : t('newp_extra.placeOrder')}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
