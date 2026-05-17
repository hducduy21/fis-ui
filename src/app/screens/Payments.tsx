import { Card, Button, Ico } from '../../components/shared'
import { MOCK } from '../../data/mock'

const TRANSACTIONS = [
  { id: 'INV-001', project: 'Yume Studio Rebrand', date: 'Apr 28, 2025', amount: 600, type: 'Deposit (50%)', status: 'paid' },
  { id: 'INV-002', project: 'Dashboard MVP', date: 'Apr 15, 2025', amount: 1200, type: 'Full payment', status: 'paid' },
  { id: 'INV-003', project: 'Yume Studio Rebrand', date: 'May 12, 2025', amount: 600, type: 'Final balance', status: 'upcoming' },
  { id: 'INV-004', project: 'Bloom API Docs', date: 'May 20, 2025', amount: 300, type: 'Deposit (50%)', status: 'draft' },
]

const STATS = [
  { label: 'Total spent', value: '$2,700', sub: 'lifetime' },
  { label: 'Outstanding', value: '$900', sub: '2 invoices', accent: true },
  { label: 'Projects funded', value: '3', sub: 'active' },
  { label: 'Avg. project', value: '$900', sub: 'per project' },
]

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  paid: { bg: '#ECFDF5', color: '#10B981', label: 'Paid' },
  upcoming: { bg: '#FFF7ED', color: '#F59E0B', label: 'Upcoming' },
  draft: { bg: 'var(--ink-100)', color: 'var(--app-ink2)', label: 'Draft' },
}

export function ScreenPayments() {
  const upcoming = TRANSACTIONS.filter((tx) => tx.status === 'upcoming')

  return (
    <div style={{ padding: '28px 36px', maxWidth: 980, margin: '0 auto' }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {STATS.map((s) => (
          <Card key={s.label} pad={18}>
            <div style={{ fontSize: 12, color: 'var(--app-ink3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.025em', color: s.accent ? 'var(--accent-amber)' : 'var(--app-ink)' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginTop: 2 }}>{s.sub}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Transaction history */}
        <div>
          <Card pad={0}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--app-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--app-ink)' }}>Transaction history</div>
              <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--app-surface)', border: '1px solid var(--app-border)', borderRadius: 8, fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', color: 'var(--app-ink2)' }}>
                <Ico.download style={{ fontSize: 13 }} /> Export CSV
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--app-border)' }}>
                  {['Invoice', 'Project', 'Date', 'Type', 'Amount', 'Status', ''].map((h) => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: 11.5, fontWeight: 600, color: 'var(--app-ink3)', textTransform: 'uppercase', letterSpacing: '.06em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TRANSACTIONS.map((tx) => {
                  const st = STATUS_STYLES[tx.status]
                  return (
                    <tr key={tx.id} style={{ borderBottom: '1px solid var(--app-border)' }}>
                      <td style={{ padding: '14px 20px', fontSize: 13, fontWeight: 600, color: 'var(--blue-600)', fontFamily: 'var(--font-mono)' }}>{tx.id}</td>
                      <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--app-ink)' }}>{tx.project}</td>
                      <td style={{ padding: '14px 20px', fontSize: 13, color: 'var(--app-ink2)' }}>{tx.date}</td>
                      <td style={{ padding: '14px 20px', fontSize: 12, color: 'var(--app-ink2)' }}>{tx.type}</td>
                      <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 700, color: 'var(--app-ink)', fontVariantNumeric: 'tabular-nums' }}>${tx.amount.toLocaleString()}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{ padding: '3px 10px', background: st.bg, color: st.color, borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{st.label}</span>
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <button style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', background: 'var(--ink-50)', border: '1px solid var(--app-border)', borderRadius: 6, fontFamily: 'inherit', fontSize: 12, color: 'var(--app-ink2)', cursor: 'pointer' }}>
                          <Ico.download style={{ fontSize: 12 }} /> PDF
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Upcoming milestones */}
          <Card pad={18}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 14 }}>Upcoming payments</div>
            {upcoming.map((tx) => (
              <div key={tx.id} style={{ padding: '14px 16px', background: '#FFF7ED', borderRadius: 12, marginBottom: 10, border: '1px solid #FDE68A' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>{tx.project}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#F59E0B' }}>${tx.amount.toLocaleString()}</div>
                </div>
                <div style={{ fontSize: 12, color: '#92400E' }}>{tx.type} · Due {tx.date}</div>
                <Button size="sm" style={{ marginTop: 12, width: '100%' }}>Pay now</Button>
              </div>
            ))}
            {upcoming.length === 0 && (
              <div style={{ textAlign: 'center', padding: '20px 0', fontSize: 13, color: 'var(--app-ink3)' }}>No upcoming payments</div>
            )}
          </Card>

          {/* Payment method */}
          <Card pad={18}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 14 }}>Payment method</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: '1px solid var(--app-border)', borderRadius: 10 }}>
              <div style={{ width: 36, height: 24, background: 'linear-gradient(135deg, #1a56db, #0b5fff)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>VISA</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>•••• •••• •••• 4242</div>
                <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>Expires 12/2027</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', background: '#ECFDF5', color: '#10B981', borderRadius: 4 }}>Default</span>
            </div>
            <button style={{ marginTop: 10, width: '100%', padding: '8px', background: 'transparent', border: '1px dashed var(--app-border)', borderRadius: 8, fontFamily: 'inherit', fontSize: 12.5, color: 'var(--app-ink2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Ico.plus style={{ fontSize: 14 }} /> Add payment method
            </button>
          </Card>

          {/* Projects summary */}
          <Card pad={18}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 14 }}>By project</div>
            {MOCK.projects.map((p) => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--app-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                  <div style={{ height: 4, background: 'var(--ink-100)', borderRadius: 2, marginTop: 6, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(p.paid / p.price) * 100}%`, background: 'var(--blue-600)', borderRadius: 2 }} />
                  </div>
                </div>
                <div style={{ marginLeft: 16, textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>${p.paid.toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: 'var(--app-ink3)' }}>of ${p.price.toLocaleString()}</div>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  )
}
