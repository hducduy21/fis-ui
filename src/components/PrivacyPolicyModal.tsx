import { useState } from 'react'
import type { TFn } from '../data/i18n'

export function PrivacyPolicyModal({ t, onAccept, onDecline }: {
  t: TFn
  onAccept: () => Promise<void>
  onDecline: () => Promise<void>
}) {
  const [loading, setLoading] = useState(false)

  async function handle(accepted: boolean) {
    setLoading(true)
    try {
      await (accepted ? onAccept() : onDecline())
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.65)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{
        width: '100%', maxWidth: 560,
        background: 'var(--app-surface)',
        borderRadius: 16,
        boxShadow: '0 32px 80px rgba(0,0,0,.45)',
        display: 'flex', flexDirection: 'column',
        maxHeight: '90vh',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '24px 28px 20px', borderBottom: '1px solid var(--app-border)' }}>
          <div style={{
            flexShrink: 0,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 40, height: 40, borderRadius: 10,
            background: 'rgba(11,95,255,.1)',
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B5FFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h2 style={{
            margin: 0, fontSize: 18, fontWeight: 700,
            color: 'var(--app-ink)', letterSpacing: '-0.02em',
          }}>
            {t('privacy.title')}
          </h2>
        </div>

        {/* Scrollable content */}
        <div style={{ padding: '20px 28px', overflowY: 'auto', flex: 1, lineHeight: 1.65 }}>
          <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--app-ink2)' }}>
            {t('privacy.intro')}
          </p>

          <p style={{ margin: '0 0 10px', fontSize: 14, color: 'var(--app-ink2)' }}>
            {t('privacy.purposeTitle')}
          </p>
          <ul style={{ margin: '0 0 16px', paddingLeft: 20, fontSize: 14, color: 'var(--app-ink2)', listStyleType: 'disc' }}>
            <li style={{ marginBottom: 6 }}>{t('privacy.item1')}</li>
            <li>{t('privacy.item2')}</li>
          </ul>

          <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--app-ink2)' }}>
            {t('privacy.contact')}
          </p>

          <div style={{
            padding: '12px 16px',
            background: 'rgba(234,179,8,.08)',
            border: '1px solid rgba(234,179,8,.25)',
            borderRadius: 8,
            fontSize: 13,
            color: '#92400E',
          }}>
            {t('privacy.declineNote')}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 28px',
          borderTop: '1px solid var(--app-border)',
          display: 'flex', gap: 10, justifyContent: 'flex-end',
        }}>
          <button
            onClick={() => handle(false)}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: 'transparent',
              color: 'var(--app-ink2)',
              border: '1px solid var(--app-border)',
              borderRadius: 10,
              fontFamily: 'inherit', fontSize: 14, fontWeight: 500,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
            }}
          >
            {t('privacy.decline')}
          </button>
          <button
            onClick={() => handle(true)}
            disabled={loading}
            style={{
              padding: '10px 24px',
              background: 'linear-gradient(180deg,#2E5CFF,#0B5FFF)',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              fontFamily: 'inherit', fontSize: 14, fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 12px rgba(11,95,255,.3)',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '…' : t('privacy.accept')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function PrivacyBlocked({ t, onReconsider }: {
  t: TFn
  onReconsider: () => void
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9998,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{
        maxWidth: 440,
        background: 'var(--app-surface)',
        borderRadius: 16,
        padding: '40px 32px',
        textAlign: 'center',
        boxShadow: '0 32px 80px rgba(0,0,0,.45)',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 52, height: 52, borderRadius: 14,
          background: 'rgba(239,68,68,.1)', marginBottom: 20,
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h2 style={{
          margin: '0 0 12px', fontSize: 18, fontWeight: 700,
          color: 'var(--app-ink)', letterSpacing: '-0.02em',
        }}>
          {t('privacy.blockedTitle')}
        </h2>
        <p style={{
          margin: '0 0 28px', fontSize: 14,
          color: 'var(--app-ink2)', lineHeight: 1.6,
        }}>
          {t('privacy.blockedBody')}
        </p>
        <button
          onClick={onReconsider}
          style={{
            padding: '11px 28px',
            background: 'linear-gradient(180deg,#2E5CFF,#0B5FFF)',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontFamily: 'inherit', fontSize: 14, fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(11,95,255,.3)',
          }}
        >
          {t('privacy.reconsider')}
        </button>
      </div>
    </div>
  )
}
