import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { OrivoMark, Ico, LangSwitch } from '../../components/shared'
import { useAuth } from '../../auth/AuthContext'
import type { TFn, AppLang } from '../../data/i18n'
import { authErrorMessage } from '../../data/authRules'
import { ConsentCheckbox } from '../../components/ConsentCheckbox'
import { PRIVACY_POLICY_NOT_ACCEPTED, saveGoogleConsent } from '../../auth/googleConsent'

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

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string
const REDIRECT_URI = `${window.location.origin}/auth/callback`

function buildGoogleAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'email profile',
    access_type: 'offline',
    prompt: 'select_account',
  })
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

export function ScreenSignIn({ onSignIn, t, lang, setLang, googleError, sessionExpired, accountNotice }: { onSignIn: () => void; t: TFn; lang: AppLang; setLang: (l: AppLang) => void; googleError?: string; sessionExpired?: boolean; accountNotice?: 'ACCOUNT_BANNED' | 'ACCOUNT_DISABLED' }) {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const consentRefused = googleError === PRIVACY_POLICY_NOT_ACCEPTED
  const [error, setError] = useState(consentRefused ? '' : (googleError ?? ''))
  const [consent, setConsent] = useState(false)
  const [loading, setLoading] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)

  // BUG-068: after a redirect to /login, focus starts on the first field (not on body).
  useEffect(() => {
    emailRef.current?.focus()
  }, [])
  // BUG-043: a banned/disabled login shows only the localized notice, never the raw backend text.
  const [loginAccountCode, setLoginAccountCode] = useState<'ACCOUNT_BANNED' | 'ACCOUNT_DISABLED' | undefined>()
  const notice = loginAccountCode ?? accountNotice

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !password) return
    setError('')
    setLoginAccountCode(undefined)
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result.success) {
      onSignIn()
    } else if (result.accountCode) {
      // The 403 interceptor stored the code for the next /login render; it is shown here instead.
      sessionStorage.removeItem('orivo_session_expired')
      setLoginAccountCode(result.accountCode)
    } else {
      setError(
        // BUG-056: never show raw backend text; known codes are localized, others get a generic message.
        result.throttledMinutes != null ? t('signin.tooManyAttempts', { n: result.throttledMinutes }) : authErrorMessage(result.code, t),
      )
    }
  }

  return (
    <div className="rsp-auth-grid" style={{ background: 'var(--app-bg)' }}>
      {/* Left: form */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48 }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 48 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <OrivoMark size={32} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em', color: 'var(--app-ink)' }}>Orivo Studio</div>
            </div>
            <LangSwitch lang={lang} setLang={setLang} />
          </div>
          <h1 className="orivo-display" style={{ margin: 0, fontSize: 34, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--app-ink)', lineHeight: 1.1 }}>{t('signin.welcome')}</h1>
          <p style={{ margin: '10px 0 32px', fontSize: 15, color: 'var(--app-ink2)', lineHeight: 1.5 }}>{t('signin.sub')}</p>

          {(sessionExpired || notice) && (
            <div role="alert" style={{ padding: '10px 14px', marginBottom: 16, background: 'rgba(234,179,8,.1)', border: '1px solid rgba(234,179,8,.35)', borderRadius: 8, fontSize: 13, color: '#92400E' }}>
              {notice === 'ACCOUNT_BANNED' ? t('signin.accountBanned') : notice === 'ACCOUNT_DISABLED' ? t('signin.accountDisabled') : t('signin.sessionExpired')}
            </div>
          )}

          <a href={buildGoogleAuthUrl()} onClick={() => saveGoogleConsent(consent)} style={{
            width: '100%', padding: '14px 18px',
            background: 'var(--app-surface)', color: 'var(--app-ink)',
            border: '1px solid var(--app-border)', borderRadius: 12,
            fontFamily: 'inherit', fontSize: 15, fontWeight: 600,
            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            boxShadow: '0 1px 2px rgba(11,17,47,.04)', textDecoration: 'none', boxSizing: 'border-box',
          }}>
            <Ico.google style={{ fontSize: 20 }} /> {t('signin.google')}
          </a>

          <div style={{ marginTop: 12 }}>
            <ConsentCheckbox
              id="signin-consent"
              t={t}
              checked={consent}
              onChange={setConsent}
              error={consentRefused && !consent ? t('authErrors.code.PRIVACY_POLICY_NOT_ACCEPTED') : undefined}
              helper={t('consent.helper')}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0', color: 'var(--app-ink3)', fontSize: 12 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--app-border)' }} />
            <span>{t('signin.or')}</span>
            <div style={{ flex: 1, height: 1, background: 'var(--app-border)' }} />
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label htmlFor="signin-email" className="sr-only">{t('signin.lbl_email')}</label>
            <input
              id="signin-email"
              ref={emailRef}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={255}
              placeholder={t('signin.ph_email')}
              autoComplete="email"
              required
              style={{ padding: '12px 14px', background: 'var(--app-surface)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, outline: 'none' }}
            />
            <label htmlFor="signin-password" className="sr-only">{t('signin.lbl_password')}</label>
            <input
              id="signin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              maxLength={72}
              placeholder={t('signin.ph_password')}
              autoComplete="current-password"
              required
              style={{ padding: '12px 14px', background: 'var(--app-surface)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, outline: 'none' }}
            />
            {error && (
              <div role="alert" style={{ padding: '10px 14px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 8, fontSize: 13, color: '#DC2626' }}>
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              style={{ padding: '12px 18px', background: 'linear-gradient(180deg, #2E5CFF, #0B5FFF)', color: '#fff', border: 'none', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(11,95,255,.3)', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? '…' : t('signin.submit')}
            </button>
          </form>

          <div style={{ marginTop: 32, fontSize: 13, color: 'var(--app-ink2)' }}>
            {t('signin.newQ')}{' '}
            <Link to="/register" style={{ color: 'var(--blue-600)', textDecoration: 'none', fontWeight: 600 }}>
              {t('signin.newCta')}
            </Link>
          </div>
          <div style={{ marginTop: 64, fontSize: 11.5, color: 'var(--app-ink3)', lineHeight: 1.5 }}>
            {t('signin.legal')} <a href="#" style={{ color: 'var(--app-ink2)' }}>{t('signin.terms')}</a> {t('common.and')} <a href="#" style={{ color: 'var(--app-ink2)' }}>{t('signin.priv')}</a>.
          </div>
        </div>
      </div>

      {/* Right: visual */}
      <div className="rsp-auth-right" style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #03174A 0%, #0B5FFF 60%, #06B6D4 100%)', alignItems: 'flex-end', padding: 48 }}>
        <div style={{ position: 'absolute', inset: 0, opacity: .95 }}>
          <FloatCard top="14%" left="12%" rotate="-4deg" w={300}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: '#10B981' }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: '#10B981', textTransform: 'uppercase', letterSpacing: '.06em' }}>BUILD · 68%</span>
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0A0E1A', letterSpacing: '-0.01em' }}>{t('signin.cardTitle')}</div>
            <div style={{ fontSize: 11.5, color: '#6B7280', marginTop: 3 }}>{t('signin.cardEst')}</div>
            <div style={{ height: 5, background: '#F3F4F6', borderRadius: 3, marginTop: 12, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '68%', background: '#0B5FFF', borderRadius: 3 }} />
            </div>
          </FloatCard>
          <FloatCard top="38%" left="38%" rotate="3deg" w={280}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#7C3AED', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>{t('signin.cardNew')}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0A0E1A', letterSpacing: '-0.01em', marginBottom: 8 }}>{t('signin.cardNewBody')}</div>
            <div style={{ display: 'flex', gap: 6 }}>
              <div style={{ padding: '4px 10px', background: '#10B981', color: '#fff', borderRadius: 6, fontSize: 11, fontWeight: 600 }}>{t('signin.cardApprove')}</div>
              <div style={{ padding: '4px 10px', background: '#F3F4F6', color: '#0A0E1A', borderRadius: 6, fontSize: 11, fontWeight: 600 }}>{t('signin.cardRevise')}</div>
            </div>
          </FloatCard>
          <FloatCard top="62%" left="14%" rotate="-2deg" w={240}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#10B981', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>{t('signin.cardPaid')}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: '#0A0E1A', letterSpacing: '-0.02em' }}>18.500.000 VND</span>
              <span style={{ fontSize: 11.5, color: '#6B7280' }}>{t('signin.cardPaidSub')}</span>
            </div>
          </FloatCard>
        </div>
        <div style={{ position: 'relative', color: '#fff' }}>
          <div className="orivo-display" style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.15, maxWidth: 440 }}>
            {t('signin.visualTitle')}
          </div>
          <div style={{ fontSize: 14, opacity: .85, marginTop: 14, maxWidth: 380 }}>{t('signin.visualSub')}</div>
        </div>
      </div>
    </div>
  )
}
