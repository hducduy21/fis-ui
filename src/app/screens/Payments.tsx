import { useState } from 'react'
import { Card, Button, Ico } from '../../components/shared'
import { PayOsModal } from '../../components/PayOsModal'
import { useAsync } from '../../hooks/useAsync'
import { invoicesApi } from '../../api/invoices'
import { formatDate } from '../../data/utils'
import { invoiceTypeLabel } from '../../data/invoiceLabel'
import { currencyOf, currencyRows, formatMoney } from '../../data/money'
import { MoneyTotals } from '../../components/MoneyTotals'
import { LoadError } from '../../components/LoadError'
import type { InvoiceResponse } from '../../api/types'
import type { TFn } from '../../data/i18n'

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  PAID: { bg: '#ECFDF5', color: '#10B981' },
  PENDING: { bg: '#FFF7ED', color: '#F59E0B' },
  OVERDUE: { bg: '#FEF2F2', color: '#EF4444' },
}

function Spinner({ t }: { t: TFn }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, color: 'var(--app-ink3)' }}>
      {t('common.loading')}
    </div>
  )
}

export function ScreenPayments({ t }: { t: TFn }) {
  const { data: invoices, loading: loadingInvoices, refetch } = useAsync(invoicesApi.list)
  const {
    data: stats,
    loading: loadingStats,
    error: statsError,
    refetch: refetchStats,
  } = useAsync(invoicesApi.stats)
  const [payOsInvoiceId, setPayOsInvoiceId] = useState<string | null>(null)

  if ((loadingInvoices && invoices === null) || (loadingStats && stats === null)) return <Spinner t={t} />

  const list: InvoiceResponse[] = invoices ?? []
  const pending = list.filter((inv) => inv.status === 'PENDING' || inv.status === 'OVERDUE')

  const paid = currencyRows(stats?.byCurrency, (c) => c.totalPaid)
  const upcoming = currencyRows(stats?.byCurrency, (c) => c.upcomingAmount)
  // `stats.totalInvoices` spans all currencies, so each average counts its own currency's invoices.
  const averages = currencyRows(stats?.byCurrency, (c) => c.totalPaid + c.upcomingAmount).flatMap(
    ([code, total]): [string, number][] => {
      const count = list.filter((inv) => currencyOf(inv.currency) === code).length
      return count ? [[code, total / count]] : []
    },
  )

  const statCards = [
    { label: t('pay.stat_paid'), value: <MoneyTotals rows={paid} />, sub: t('pay.lifetime') },
    { label: t('pay.stat_outstanding'), value: <MoneyTotals rows={upcoming} />, sub: (stats?.upcomingCount ?? 0) !== 1 ? t('pay.stat_paid_sub', { n: stats?.upcomingCount ?? 0 }) : `1 ${t('pay.col_invoice')}`, accent: true },
    { label: t('pay.stat_total'), value: String(stats?.totalInvoices ?? 0), sub: t('pay.allTime') },
    { label: t('pay.stat_avg_inv'), value: averages.length ? <MoneyTotals rows={averages} /> : '—', sub: t('pay.perInvoice') },
  ]

  function getStatusLabel(status: string): string {
    if (status === 'PAID') return t('pay.statusPaid')
    if (status === 'PENDING') return t('pay.statusPending')
    if (status === 'OVERDUE') return t('pay.statusOverdue')
    return status
  }

  function typeLabel(inv: InvoiceResponse): string {
    const label = inv.kind === 'DEPOSIT' ? t('pay.typeDeposit') : t('pay.typeFinal')
    const crLabel = inv.kind === 'DEPOSIT' ? t('pay.typeCrDeposit') : label
    return invoiceTypeLabel(inv, label, crLabel)
  }

  function handlePaid() {
    refetch()
    refetchStats()
  }

  return (
    <div className="rsp-page-md">
      {/* Stats */}
      {statsError !== null && !stats ? (
        <Card pad={0} style={{ marginBottom: 28 }}>
          <LoadError t={t} message={statsError} onRetry={refetchStats} />
        </Card>
      ) : (
        <div className="rsp-grid-4" style={{ gap: 14, marginBottom: 28 }}>
          {statCards.map((s) => (
            <Card key={s.label} pad={18}>
              <div style={{ fontSize: 12, color: 'var(--app-ink3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: typeof s.value === 'string' ? 26 : 20, fontWeight: 700, letterSpacing: '-0.025em', color: s.accent ? 'var(--accent-amber)' : 'var(--app-ink)' }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginTop: 2 }}>{s.sub}</div>
            </Card>
          ))}
        </div>
      )}

      <div className="rsp-grid-pay" style={{ gap: 20 }}>
        {/* Invoice table */}
        <div>
          <Card pad={0}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--app-ink)' }}>{t('pay.invoiceHistory')}</div>
              <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 8, fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', color: 'var(--app-ink2)' }}>
                <Ico.download style={{ fontSize: 13 }} /> {t('pay.exportCsv')}
              </button>
            </div>
            {list.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', fontSize: 14, color: 'var(--app-ink3)' }}>{t('pay.noInvoices')}</div>
            ) : (
              <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table style={{ width: '100%', minWidth: 560, borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--app-border)' }}>
                    {[t('pay.col_invoice'), t('pay.col_project'), t('pay.col_date'), t('pay.col_type'), t('pay.col_amount'), t('pay.col_status'), ''].map((h) => (
                      <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: 11.5, fontWeight: 600, color: 'var(--app-ink3)', textTransform: 'uppercase', letterSpacing: '.06em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.map((inv) => {
                    const st = STATUS_COLORS[inv.status] ?? STATUS_COLORS.PENDING
                    return (
                      <tr key={inv.id} style={{ borderBottom: '1px solid var(--app-border)' }}>
                        <td style={{ padding: '14px 20px', fontSize: 13, fontWeight: 600, color: 'var(--blue-600)', fontFamily: 'var(--font-mono)' }}>{inv.invoiceNumber}</td>
                        <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--app-ink)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inv.projectName}</td>
                        <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--app-ink2)' }}>{formatDate(inv.paidAt ?? inv.createdAt)}</td>
                        <td style={{ padding: '14px 20px', fontSize: 12, color: 'var(--app-ink2)' }}>{typeLabel(inv)}</td>
                        <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 700, color: 'var(--app-ink)', fontVariantNumeric: 'tabular-nums' }}>{formatMoney(inv.amount, inv.currency)}</td>
                        <td style={{ padding: '14px 20px' }}>
                          <span style={{ padding: '3px 10px', background: st.bg, color: st.color, borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{getStatusLabel(inv.status)}</span>
                        </td>
                        <td style={{ padding: '14px 20px' }}>
                          {inv.status === 'PAID' ? (
                            <button style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', background: 'var(--ink-50)', border: '1px solid var(--app-border)', borderRadius: 6, fontFamily: 'inherit', fontSize: 12, color: 'var(--app-ink2)', cursor: 'pointer' }}>
                              <Ico.download style={{ fontSize: 12 }} /> PDF
                            </button>
                          ) : currencyOf(inv.currency) === 'VND' && (
                            <button
                              onClick={() => setPayOsInvoiceId(inv.id)}
                              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', background: 'var(--blue-600)', border: 'none', borderRadius: 6, fontFamily: 'inherit', fontSize: 12, color: '#fff', cursor: 'pointer' }}
                            >
                              {t('pay.payBtn')}
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Pending payments */}
          <Card pad={18}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 14 }}>{t('pay.upcomingPayments')}</div>
            {pending.map((inv) => (
              <div key={inv.id} style={{ padding: '14px 16px', background: '#FFF7ED', borderRadius: 12, marginBottom: 10, border: '1px solid #FDE68A' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inv.projectName}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#F59E0B' }}>{formatMoney(inv.amount, inv.currency)}</div>
                </div>
                <div style={{ fontSize: 12, color: '#92400E' }}>{typeLabel(inv)}{inv.dueAt ? ` · ${formatDate(inv.dueAt)}` : ''}</div>
                {currencyOf(inv.currency) === 'VND' && (
                  <Button
                    size="sm"
                    style={{ marginTop: 12, width: '100%' }}
                    onClick={() => setPayOsInvoiceId(inv.id)}
                  >
                    {t('pay.payNow')}
                  </Button>
                )}
              </div>
            ))}
            {pending.length === 0 && (
              <div style={{ textAlign: 'center', padding: '20px 0', fontSize: 13, color: 'var(--app-ink3)' }}>{t('pay.noUpcoming')}</div>
            )}
          </Card>

          {/* Payment method placeholder */}
          <Card pad={18}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 14 }}>{t('pay.paymentMethodLabel')}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: '1px solid var(--app-border)', borderRadius: 10 }}>
              <div style={{ width: 36, height: 24, background: 'linear-gradient(135deg, #1a56db, #0b5fff)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>VISA</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>•••• •••• •••• 4242</div>
                <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{t('pay.expires', { d: '12/2027' })}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', background: '#ECFDF5', color: '#10B981', borderRadius: 4 }}>{t('pay.defaultBadge')}</span>
            </div>
            <button style={{ marginTop: 10, width: '100%', padding: '8px', background: 'transparent', border: '1px dashed var(--app-border)', borderRadius: 8, fontFamily: 'inherit', fontSize: 12.5, color: 'var(--app-ink2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Ico.plus style={{ fontSize: 14 }} /> {t('set.addMethod')}
            </button>
          </Card>
        </div>
      </div>

      {payOsInvoiceId && (
        <PayOsModal
          invoiceId={payOsInvoiceId}
          t={t}
          onClose={() => setPayOsInvoiceId(null)}
          onPaid={handlePaid}
        />
      )}
    </div>
  )
}
