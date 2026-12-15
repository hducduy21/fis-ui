import { useEffect, useState } from 'react'
import axios from 'axios'
import { QRCodeSVG } from 'qrcode.react'
import { invoicesApi } from '../api/invoices'
import type { PayOsPaymentResponse } from '../api/types'
import type { TFn } from '../data/i18n'
import { formatVND } from '../data/utils'
import { parseServerDate } from '../data/serverDate'
import { currencyErrorText } from '../data/currencyErrors'
import { rememberPayOsOrder } from '../data/payosOrders'

const POLL_INTERVAL_MS = 5000

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function PayOsModal({
  invoiceId,
  t,
  onClose,
  onPaid,
}: {
  invoiceId: string
  t: TFn
  onClose: () => void
  onPaid: () => void
}) {
  const [data, setData] = useState<PayOsPaymentResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [paid, setPaid] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  async function fetchLink() {
    try {
      const result = await invoicesApi.payos(invoiceId)
      if (result.success && result.data) {
        rememberPayOsOrder(result.data.orderCode, invoiceId)
        setData(result.data)
      } else {
        setError(currencyErrorText(result.message, t) ?? result.message)
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setPaid(true)
      } else {
        const message = axios.isAxiosError(err)
          ? (err.response?.data as { message?: string } | undefined)?.message
          : undefined
        setError(currencyErrorText(message, t) ?? message ?? t('pay.payos_createError'))
      }
    } finally {
      setLoading(false)
    }
  }

  function createLink() {
    setLoading(true)
    setError(null)
    setPaid(false)
    void fetchLink()
  }

  // A different invoice restarts the flow (adjust state during render).
  const [linkInvoiceId, setLinkInvoiceId] = useState(invoiceId)
  if (linkInvoiceId !== invoiceId) {
    setLinkInvoiceId(invoiceId)
    setLoading(true)
    setError(null)
    setPaid(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch: state is only set after the awaited request (initial state is already loading)
    void fetchLink()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchLink only reads invoiceId and t; re-run per invoice, not per render
  }, [invoiceId])

  useEffect(() => {
    if (!data || paid) return
    const interval = window.setInterval(async () => {
      const result = await invoicesApi.list()
      if (!result.success || !result.data) return
      const invoice = result.data.find((inv) => inv.id === invoiceId)
      if (invoice?.status === 'PAID') setPaid(true)
    }, POLL_INTERVAL_MS)
    return () => window.clearInterval(interval)
  }, [data, paid, invoiceId])

  const expiredAt = data?.expiredAt ?? null
  useEffect(() => {
    if (!expiredAt || paid) return
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [expiredAt, paid])

  useEffect(() => {
    if (!paid) return
    onPaid()
    const timeout = window.setTimeout(onClose, 2000)
    return () => window.clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once when paid flips; onPaid/onClose identities change every render
  }, [paid])

  async function handleIvePaid() {
    setLoading(true)
    const result = await invoicesApi.list()
    setLoading(false)
    if (!result.success || !result.data) return
    const invoice = result.data.find((inv) => inv.id === invoiceId)
    if (invoice?.status === 'PAID') setPaid(true)
  }

  const expiresInMs = data?.expiredAt ? parseServerDate(data.expiredAt).getTime() - now : null
  const isExpired = expiresInMs !== null && expiresInMs <= 0

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.65)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 420,
          background: 'var(--app-surface)',
          borderRadius: 16,
          boxShadow: '0 32px 80px rgba(0,0,0,.45)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px', borderBottom: '1px solid var(--app-border)' }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--app-ink)', letterSpacing: '-0.02em' }}>
            {t('pay.payos_title')}
          </h2>
          <button
            onClick={onClose}
            aria-label={t('pay.payos_close')}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--app-ink3)', lineHeight: 1, padding: 4 }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          {loading && !data && (
            <div style={{ padding: '40px 0', fontSize: 14, color: 'var(--app-ink3)' }}>{t('pay.payos_creating')}</div>
          )}

          {error && (
            <div style={{ width: '100%', textAlign: 'center' }}>
              <div style={{
                padding: '12px 16px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)',
                borderRadius: 8, fontSize: 13, color: '#DC2626', marginBottom: 16,
              }}>
                {error}
              </div>
              <button
                onClick={createLink}
                style={{
                  padding: '10px 24px', background: 'linear-gradient(180deg,#2E5CFF,#0B5FFF)', color: '#fff',
                  border: 'none', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                }}
              >
                {t('pay.payos_tryAgain')}
              </button>
            </div>
          )}

          {paid && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 48, height: 48, borderRadius: '50%', background: '#ECFDF5', marginBottom: 14,
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{t('pay.payos_success')}</div>
            </div>
          )}

          {data && !paid && !error && (
            <>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--app-ink2)', textAlign: 'center' }}>{t('pay.payos_subtitle')}</p>

              <div style={{ padding: 16, background: '#fff', borderRadius: 12, border: '1px solid var(--app-border)' }}>
                {isExpired ? (
                  <div style={{ width: 200, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: 'var(--app-ink3)', textAlign: 'center', padding: 12 }}>
                    {t('pay.payos_expired')}
                  </div>
                ) : (
                  <QRCodeSVG value={data.qrCode} size={200} />
                )}
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: 'var(--app-ink3)' }}>{t('pay.payos_amount')}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--app-ink)' }}>{formatVND(data.amount)}</div>
              </div>

              {!isExpired && expiresInMs !== null && (
                <div style={{ fontSize: 12.5, color: 'var(--app-ink3)' }}>
                  {t('pay.payos_expiresIn', { d: formatCountdown(expiresInMs) })}
                </div>
              )}

              {isExpired ? (
                <button
                  onClick={createLink}
                  style={{
                    padding: '10px 24px', background: 'linear-gradient(180deg,#2E5CFF,#0B5FFF)', color: '#fff',
                    border: 'none', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  {t('pay.payos_refresh')}
                </button>
              ) : (
                <button
                  onClick={handleIvePaid}
                  disabled={loading}
                  style={{
                    width: '100%', padding: '10px 24px', background: 'linear-gradient(180deg,#2E5CFF,#0B5FFF)', color: '#fff',
                    border: 'none', borderRadius: 10, fontFamily: 'inherit', fontSize: 14, fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading ? '…' : t('pay.payos_ivePaid')}
                </button>
              )}

              <div style={{ fontSize: 12, color: 'var(--app-ink3)', textAlign: 'center' }}>{t('pay.payos_waiting')}</div>

              <div style={{ width: '100%', borderTop: '1px solid var(--app-border)', paddingTop: 14, textAlign: 'center' }}>
                <div style={{ fontSize: 12.5, color: 'var(--app-ink3)', marginBottom: 8 }}>{t('pay.payos_checkoutFallback')}</div>
                <a
                  href={data.checkoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-block', padding: '8px 16px', border: '1px solid var(--app-border)',
                    borderRadius: 8, fontSize: 13, fontWeight: 600, color: 'var(--app-ink2)', textDecoration: 'none',
                  }}
                >
                  {t('pay.payos_openCheckout')}
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
