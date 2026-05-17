import { useState, type JSX } from 'react'
import { Card, Button, Ico, Avatar } from '../../components/shared'
import { MOCK } from '../../data/mock'

type Tab = 'profile' | 'billing' | 'security' | 'notifications'

const TABS: { k: Tab; label: string; icon: JSX.Element }[] = [
  { k: 'profile', label: 'Profile', icon: <Ico.cog /> },
  { k: 'billing', label: 'Billing', icon: <Ico.card /> },
  { k: 'security', label: 'Security', icon: <Ico.shield /> },
  { k: 'notifications', label: 'Notifications', icon: <Ico.bell /> },
]

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} style={{
      width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
      background: on ? 'var(--blue-600)' : 'var(--app-border)', position: 'relative', flexShrink: 0,
      transition: 'background .15s',
    }}>
      <div style={{ width: 18, height: 18, borderRadius: 9, background: '#fff', position: 'absolute', top: 3, left: on ? 23 : 3, transition: 'left .15s', boxShadow: '0 1px 3px rgba(0,0,0,.25)' }} />
    </button>
  )
}

export function ScreenSettings() {
  const [tab, setTab] = useState<Tab>('profile')
  const [name, setName] = useState(MOCK.user.name)
  const [email, setEmail] = useState(MOCK.user.email)
  const [company, setCompany] = useState(MOCK.user.org)
  const [notifs, setNotifs] = useState({ updates: true, payment: true, design: true, marketing: false })

  function toggleNotif(k: keyof typeof notifs) {
    setNotifs((prev) => ({ ...prev, [k]: !prev[k] }))
  }

  return (
    <div style={{ padding: '28px 36px', maxWidth: 860, margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24 }}>
        {/* Tab nav */}
        <div>
          <Card pad={8}>
            {TABS.map((t) => {
              const active = tab === t.k
              return (
                <button key={t.k} onClick={() => setTab(t.k)} style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                  background: active ? 'var(--blue-50)' : 'transparent', color: active ? 'var(--blue-700)' : 'var(--app-ink)',
                  border: 'none', borderRadius: 8, fontFamily: 'inherit', fontSize: 13.5, fontWeight: active ? 600 : 500,
                  cursor: 'pointer', textAlign: 'left', marginBottom: 2,
                }}>
                  <span style={{ fontSize: 16, opacity: active ? 1 : 0.6 }}>{t.icon}</span>
                  {t.label}
                </button>
              )
            })}
          </Card>
        </div>

        {/* Content */}
        <div>
          {tab === 'profile' && (
            <Card pad={24}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 22 }}>Profile</div>
              {/* Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid var(--app-border)' }}>
                <Avatar name={MOCK.user.name} size={64} hue={MOCK.user.avatarHue} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{MOCK.user.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginBottom: 10 }}>{MOCK.user.email}</div>
                  <button style={{ padding: '6px 14px', background: 'var(--ink-50)', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', color: 'var(--app-ink2)' }}>Change photo</button>
                </div>
              </div>
              {/* Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Full name', value: name, setter: setName },
                  { label: 'Email address', value: email, setter: setEmail },
                  { label: 'Company / org', value: company, setter: setCompany },
                ].map((f) => (
                  <div key={f.label}>
                    <label style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 6 }}>{f.label}</label>
                    <input
                      value={f.value} onChange={(e) => f.setter(e.target.value)}
                      style={{ width: '100%', padding: '10px 14px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 9, fontFamily: 'inherit', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                ))}
                <div style={{ marginTop: 4 }}>
                  <Button>Save changes</Button>
                </div>
              </div>
            </Card>
          )}

          {tab === 'billing' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card pad={24}>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 18 }}>Billing</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>Payment methods</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: '1px solid var(--app-border)', borderRadius: 10, marginBottom: 10 }}>
                  <div style={{ width: 40, height: 26, background: 'linear-gradient(135deg, #1a56db, #0b5fff)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>VISA</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>•••• •••• •••• 4242</div>
                    <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>Expires 12/2027</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', background: '#ECFDF5', color: '#10B981', borderRadius: 4 }}>Default</span>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--app-ink3)', fontSize: 16 }}><Ico.more /></button>
                </div>
                <button style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px dashed var(--app-border)', borderRadius: 9, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Ico.plus style={{ fontSize: 15 }} /> Add payment method
                </button>
              </Card>
              <Card pad={24}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 4 }}>Billing address</div>
                <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 16 }}>Used for invoices and receipts</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {['Full name', 'Email', 'Address', 'City / State', 'Postal code', 'Country'].map((field) => (
                    <div key={field} style={{ gridColumn: field === 'Address' ? '1 / -1' : 'auto' }}>
                      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 5 }}>{field}</label>
                      <input placeholder="" style={{ width: '100%', padding: '10px 13px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 8, fontFamily: 'inherit', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 16 }}><Button>Save address</Button></div>
              </Card>
            </div>
          )}

          {tab === 'security' && (
            <Card pad={24}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 22 }}>Security</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ paddingBottom: 20, borderBottom: '1px solid var(--app-border)' }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>Change password</div>
                  <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 14 }}>Last changed 30 days ago</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {['Current password', 'New password', 'Confirm new password'].map((label) => (
                      <div key={label}>
                        <label style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 5 }}>{label}</label>
                        <input type="password" style={{ width: '100%', padding: '10px 14px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 9, fontFamily: 'inherit', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                      </div>
                    ))}
                    <div style={{ marginTop: 4 }}><Button>Update password</Button></div>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>Two-factor authentication</div>
                  <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 14 }}>Add an extra layer of security to your account</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', border: '1px solid var(--app-border)', borderRadius: 10 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>Authenticator app</div>
                      <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginTop: 2 }}>Google Authenticator, Authy, etc.</div>
                    </div>
                    <Button kind="secondary" size="sm">Set up</Button>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>Active sessions</div>
                  {[
                    { device: 'MacBook Pro — Chrome', loc: 'Ho Chi Minh City, VN', time: 'Now (current)' },
                    { device: 'iPhone 15 — Safari', loc: 'Ho Chi Minh City, VN', time: '2 days ago' },
                  ].map((s) => (
                    <div key={s.device} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--app-border)' }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--ink-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--app-ink2)', fontSize: 18 }}><Ico.cog /></div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>{s.device}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--app-ink3)' }}>{s.loc} · {s.time}</div>
                      </div>
                      {!s.time.includes('current') && (
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--accent-rose)', fontWeight: 600 }}>Revoke</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {tab === 'notifications' && (
            <Card pad={24}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 22 }}>Notification preferences</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[
                  { k: 'updates' as const, label: 'Project updates', desc: 'Stage changes, deliverables, and build progress' },
                  { k: 'payment' as const, label: 'Payment reminders', desc: 'Upcoming invoices and payment confirmations' },
                  { k: 'design' as const, label: 'Design feedback', desc: 'Comments and approval requests' },
                  { k: 'marketing' as const, label: 'Marketing & tips', desc: 'Product news and feature announcements' },
                ].map((item, i, arr) => (
                  <div key={item.k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--app-border)' : 'none' }}>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--app-ink)' }}>{item.label}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--app-ink2)', marginTop: 2 }}>{item.desc}</div>
                    </div>
                    <Toggle on={notifs[item.k]} onToggle={() => toggleNotif(item.k)} />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 20, display: 'flex', gap: 12, paddingTop: 20, borderTop: '1px solid var(--app-border)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>Delivery method</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['Email', 'In-app', 'SMS'].map((m) => (
                      <button key={m} style={{ padding: '5px 12px', background: m === 'Email' || m === 'In-app' ? 'var(--blue-600)' : 'var(--ink-50)', color: m === 'Email' || m === 'In-app' ? '#fff' : 'var(--app-ink2)', border: 'none', borderRadius: 7, fontFamily: 'inherit', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>{m}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 16 }}><Button>Save preferences</Button></div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
