import { useState } from 'react'
import { Link } from 'react-router-dom'
import { OrivoMark, LangSwitch, Ico } from '../../components/shared'
import { useAuth } from '../../auth/AuthContext'
import { ConsentCheckbox } from '../../components/ConsentCheckbox'
import type { TFn, AppLang } from '../../data/i18n'
import {
  PASSWORD_MAX,
  PHONE_INPUT_PATTERN,
  TEXT_MAX,
  authErrorMessage,
  isValidAccountPhone,
  isValidEmail,
  localizeFieldErrors,
  registerPasswordError,
} from '../../data/authRules'

type AccountType = 'personal' | 'business' | 'store' | 'agency'

const ACCOUNT_TYPES: { key: AccountType; icon: React.ReactNode; hasCompany: boolean }[] = [
  { key: 'personal', icon: <Ico.user />,     hasCompany: false },
  { key: 'business', icon: <Ico.building />, hasCompany: true  },
  { key: 'store',    icon: <Ico.bag />,      hasCompany: true  },
  { key: 'agency',   icon: <Ico.code />,     hasCompany: true  },
]

function FloatCard({ children, top, left, rotate, w }: { children: React.ReactNode; top: string; left: string; rotate: string; w: number }) {
  return (
    <div style={{
      position: 'absolute', top, left, width: w, padding: '14px 16px', borderRadius: 14,
      background: '#fff', color: '#0A0E1A',
      boxShadow: '0 24px 60px rgba(0,0,0,.3), 0 4px 12px rgba(0,0,0,.15)',
      transform: `rotate(${rotate})`,
      fontFamily: 'var(--font-sans)',
    }}>{children}</div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '12px 14px',
  background: 'var(--app-surface)',
  color: 'var(--app-ink)',
  border: '1px solid var(--app-border)',
  borderRadius: 10,
  fontFamily: 'inherit',
  fontSize: 14,
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
}

export function ScreenRegister({ onRegister, t, lang, setLang }: { onRegister: () => void; t: TFn; lang: AppLang; setLang: (l: AppLang) => void }) {
  const { register } = useAuth()
  const [accountType, setAccountType] = useState<AccountType>('personal')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState(false)
  const [consentError, setConsentError] = useState(false)
  const [loading, setLoading] = useState(false)

  const selectedType = ACCOUNT_TYPES.find((t) => t.key === accountType)!

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    // Client checks are shown under their field (BUG-055) and cleared when that field changes (BUG-054).
    const clientErrors: Record<string, string> = {}
    if (!isValidEmail(email)) clientErrors.email = t('authErrors.field.email')
    const pwdError = registerPasswordError(password)
    if (pwdError) clientErrors.password = t(pwdError === 'tooShort' ? 'register.errorShortPwd' : 'register.errorLongPwd')
    else if (password !== confirmPassword) clientErrors.confirmPassword = t('register.errorPwdMismatch')
    if (phone && !isValidAccountPhone(phone)) clientErrors.phone = t('common.invalidAccountPhone')
    setFieldErrors(clientErrors)
    setConsentError(!consent)
    if (Object.keys(clientErrors).length > 0 || !consent) return
    setLoading(true)
    const result = await register({
      fullName,
      email,
      password,
      ...(phone ? { phone } : {}),
      ...(companyName ? { companyName } : {}),
      privacyPolicyAccepted: true,
    })
    setLoading(false)
    if (result.success) {
      onRegister()
    } else {
      // BUG-056: localized text for known codes and fields, never the raw backend message.
      setError(authErrorMessage(result.code, t))
      setFieldErrors(localizeFieldErrors(result.fieldErrors ?? {}, t))
    }
  }

  // Editing a field drops its error (a password change also drops the mismatch error).
  const clearError = (...fields: string[]) =>
    setFieldErrors((prev) => {
      if (!fields.some((f) => prev[f])) return prev
      const next = { ...prev }
      for (const f of fields) delete next[f]
      return next
    })

  // Marks the input invalid and links it to the message shown under it.
  const errProps = (field: string) => ({
    'aria-invalid': fieldErrors[field] ? true : undefined,
    'aria-describedby': fieldErrors[field] ? `reg-err-${field}` : undefined,
  })
  const fieldError = (field: string) =>
    fieldErrors[field] ? (
      <div id={`reg-err-${field}`} role="alert" style={{ fontSize: 12, color: '#DC2626', marginTop: -4 }}>{fieldErrors[field]}</div>
    ) : null

  return (
    <div className="rsp-auth-grid" style={{ background: 'var(--app-bg)' }}>
      {/* Left: form */}
      <div style={{ overflowY: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '48px 48px 64px' }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 36 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <OrivoMark size={32} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em', color: 'var(--app-ink)' }}>Orivo Studio</div>
            </div>
            <LangSwitch lang={lang} setLang={setLang} />
          </div>

          <h1 className="orivo-display" style={{ margin: 0, fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--app-ink)', lineHeight: 1.1 }}>
            {t('register.title')}
          </h1>
          <p style={{ margin: '10px 0 24px', fontSize: 15, color: 'var(--app-ink2)', lineHeight: 1.5 }}>
            {t('register.sub')}
          </p>

          {/* Account type selector */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink2)', letterSpacing: '.04em', textTransform: 'uppercase', marginBottom: 10 }}>
              {t('register.typeLabel')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {ACCOUNT_TYPES.map((at) => {
                const active = accountType === at.key
                return (
                  <button
                    key={at.key}
                    type="button"
                    onClick={() => setAccountType(at.key)}
                    style={{
                      padding: '12px 14px',
                      border: `1.5px solid ${active ? 'var(--blue-600)' : 'var(--app-border)'}`,
                      borderRadius: 10,
                      background: active ? 'var(--blue-50)' : 'var(--app-surface)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: 'inherit',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                      transition: 'border-color .12s, background .12s',
                    }}
                  >
                    <span style={{ fontSize: 18, color: active ? 'var(--blue-600)' : 'var(--app-ink)', display: 'inline-flex' }}>
                      {at.icon}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: active ? 'var(--blue-700)' : 'var(--app-ink)', letterSpacing: '-0.01em' }}>
                      {t(`register.types.${at.key}.l`)}
                    </span>
                    <span style={{ fontSize: 11.5, color: 'var(--app-ink2)', lineHeight: 1.3 }}>
                      {t(`register.types.${at.key}.d`)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Form fields */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="text"
              value={fullName}
              onChange={(e) => { setFullName(e.target.value); clearError('fullName') }}
              maxLength={TEXT_MAX}
              {...errProps('fullName')}
              placeholder={t('register.ph_name')}
              autoComplete="name"
              required
              style={inputStyle}
            />
            {fieldError('fullName')}
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); clearError('email') }}
              maxLength={TEXT_MAX}
              {...errProps('email')}
              placeholder={t('register.ph_email')}
              autoComplete="email"
              required
              style={inputStyle}
            />
            {fieldError('email')}
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); clearError('password', 'confirmPassword') }}
              maxLength={PASSWORD_MAX}
              {...errProps('password')}
              placeholder={t('register.ph_password')}
              autoComplete="new-password"
              required
              style={inputStyle}
            />
            {fieldError('password')}
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); clearError('confirmPassword') }}
              {...errProps('confirmPassword')}
              placeholder={t('register.ph_confirm')}
              autoComplete="new-password"
              required
              style={{
                ...inputStyle,
                borderColor: confirmPassword && confirmPassword !== password ? 'rgba(239,68,68,.5)' : undefined,
              }}
            />
            {fieldError('confirmPassword')}

            <div style={{ height: 2 }} />

            <input
              type="tel"
              value={phone}
              onChange={(e) => { setPhone(e.target.value); clearError('phone') }}
              maxLength={20}
              pattern={PHONE_INPUT_PATTERN}
              {...errProps('phone')}
              placeholder={t('register.ph_phone')}
              autoComplete="tel"
              style={inputStyle}
            />
            {fieldError('phone')}

            {/* Company name — only shown for non-personal types */}
            {selectedType.hasCompany && (
              <>
              <input
                type="text"
                value={companyName}
                onChange={(e) => { setCompanyName(e.target.value); clearError('companyName') }}
                maxLength={TEXT_MAX}
                {...errProps('companyName')}
                placeholder={t('register.ph_company')}
                autoComplete="organization"
                style={inputStyle}
              />
              {fieldError('companyName')}
              </>
            )}

            <ConsentCheckbox
              id="register-consent"
              t={t}
              checked={consent}
              onChange={(v) => { setConsent(v); if (v) setConsentError(false) }}
              error={consentError ? t('consent.required') : undefined}
            />

            {error && (
              <div role="alert" style={{ padding: '10px 14px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 8, fontSize: 13, color: '#DC2626' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ marginTop: 4, padding: '12px 18px', background: 'linear-gradient(180deg, #2E5CFF, #0B5FFF)', color: '#fff', border: 'none', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(11,95,255,.3)', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? '…' : t('register.submit')}
            </button>
          </form>

          <div style={{ marginTop: 24, fontSize: 13, color: 'var(--app-ink2)' }}>
            {t('register.haveAccount')}{' '}
            <Link to="/login" style={{ color: 'var(--blue-600)', textDecoration: 'none', fontWeight: 600 }}>
              {t('register.signIn')}
            </Link>
          </div>
          <div style={{ marginTop: 40, fontSize: 11.5, color: 'var(--app-ink3)', lineHeight: 1.5 }}>
            {t('register.legal')}{' '}
            <a href="#" style={{ color: 'var(--app-ink2)' }}>{t('register.terms')}</a>
            {' '}{t('common.and')}{' '}
            <a href="#" style={{ color: 'var(--app-ink2)' }}>{t('register.priv')}</a>.
          </div>
        </div>
      </div>

      {/* Right: visual */}
      <div className="rsp-auth-right" style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #022C22 0%, #059669 55%, #06B6D4 100%)' }}>
        <FloatCard top="8%" left="8%" rotate="-3deg" w={300}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#7C3AED', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>
            {t('register.cardStep1')}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#0A0E1A', letterSpacing: '-0.01em', marginBottom: 10 }}>
            {t('register.cardStep1Body')}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['Design', 'Blog', 'CMS', 'Auth', 'i18n'].map((f) => (
              <span key={f} style={{ padding: '3px 8px', background: '#EEF2FF', color: '#4F46E5', borderRadius: 5, fontSize: 11, fontWeight: 600 }}>{f}</span>
            ))}
          </div>
        </FloatCard>

        <FloatCard top="32%" left="34%" rotate="2.5deg" w={270}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#0B5FFF', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>
            {t('register.cardStep2')}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#0A0E1A', letterSpacing: '-0.01em', marginBottom: 12 }}>
            {t('register.cardStep2Body')}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {['#F3F4F6', '#D1FAE5', '#DBEAFE', '#EDE9FE', '#FEF3C7'].map((c, i) => (
              <div key={i} style={{ width: 28, height: 28, borderRadius: 6, background: c, border: '1px solid rgba(0,0,0,.06)' }} />
            ))}
          </div>
        </FloatCard>

        <FloatCard top="56%" left="8%" rotate="-2deg" w={250}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: '#10B981' }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: '#10B981', textTransform: 'uppercase', letterSpacing: '.06em' }}>
              {t('register.cardStep3')}
            </span>
          </div>
          <div style={{ fontSize: 12, color: '#6B7280' }}>{t('register.cardStep3Sub')}</div>
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center' }}>
            {(['#0B5FFF', '#7C3AED', '#10B981'] as const).map((bg, i) => (
              <div key={i} style={{ width: 26, height: 26, borderRadius: 13, background: bg, color: '#fff', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: i === 0 ? 0 : -8, border: '2px solid #fff', zIndex: 3 - i, position: 'relative' }}>
                {String.fromCharCode(65 + i)}
              </div>
            ))}
            <span style={{ fontSize: 12, color: '#6B7280', marginLeft: 10 }}>{t('register.teamAssigned')}</span>
          </div>
        </FloatCard>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '38%', background: 'linear-gradient(to bottom, transparent, rgba(2,44,34,.85))' }} />

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 48, color: '#fff' }}>
          <div className="orivo-display" style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.15, maxWidth: 440 }}>
            {t('register.visualTitle')}
          </div>
          <div style={{ fontSize: 14, opacity: .85, marginTop: 14, maxWidth: 380 }}>
            {t('register.visualSub')}
          </div>
        </div>
      </div>
    </div>
  )
}
