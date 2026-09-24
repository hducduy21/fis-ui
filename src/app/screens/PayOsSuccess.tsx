import { useNavigate, useSearchParams } from 'react-router-dom'

export function PayOsSuccess() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const orderCode = params.get('orderCode')

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--app-bg)' }}>
      <div style={{ textAlign: 'center', maxWidth: 400, padding: '48px 32px' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <svg viewBox="0 0 24 24" width={36} height={36} fill="none" stroke="#16a34a" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 700, color: 'var(--app-ink)' }}>Payment successful</h2>
        {orderCode && (
          <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--app-ink2)' }}>Order #{orderCode}</p>
        )}
        <p style={{ margin: '0 0 32px', fontSize: 14, color: 'var(--app-ink2)' }}>Your invoice has been marked as paid.</p>
        <button
          onClick={() => navigate('/app/payments', { replace: true })}
          style={{ padding: '10px 24px', background: 'var(--blue-600)', border: 'none', borderRadius: 8, fontFamily: 'inherit', fontSize: 14, fontWeight: 600, color: '#fff', cursor: 'pointer' }}
        >
          Back to payments
        </button>
      </div>
    </div>
  )
}
