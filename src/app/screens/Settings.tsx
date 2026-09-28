import { useState, useEffect, useRef, type JSX } from 'react'
import axios from 'axios'
import { Card, Button, Ico, Avatar } from '../../components/shared'
import { useAsync } from '../../hooks/useAsync'
import { useAvatar } from '../../hooks/useAvatar'
import { userApi } from '../../api/user'
import { useUserProfile } from '../../auth/UserProfileContext'
import type { NotificationPreferenceResponse } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { isValidPhone } from '../../data/utils'

const AVATAR_MAX_BYTES = 5 * 1024 * 1024
const AVATAR_ALLOWED_TYPES = ['image/png', 'image/jpeg']

type Tab = 'profile' | 'billing' | 'security' | 'notifications'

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

export function ScreenSettings({ t }: { t: TFn }) {
  const [tab, setTab] = useState<Tab>('profile')
  const { profile, refetch: refetchProfile } = useUserProfile()
  const { src: avatarSrc, refetch: refetchAvatar } = useAvatar(profile?.id)

  const { data: prefs, refetch: refetchPrefs } = useAsync(userApi.notificationPreferences)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [displayTitle, setDisplayTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [avatarMsg, setAvatarMsg] = useState('')
  const avatarInputRef = useRef<HTMLInputElement>(null)

  const [notifs, setNotifs] = useState<NotificationPreferenceResponse>({
    proposalReady: true, proposalReadyEmail: true,
    stageChanges: true, stageChangesEmail: true,
    paymentReceipts: true, paymentReceiptsEmail: true,
    teamMessages: true,
    productUpdates: false, productUpdatesEmail: false,
  })

  const TABS: { k: Tab; label: string; icon: JSX.Element }[] = [
    { k: 'profile', label: t('set.tab_profile'), icon: <Ico.cog /> },
    { k: 'billing', label: t('set.tab_billing'), icon: <Ico.card /> },
    { k: 'security', label: t('set.tab_security'), icon: <Ico.shield /> },
    { k: 'notifications', label: t('set.tab_notif'), icon: <Ico.bell /> },
  ]

  useEffect(() => {
    if (profile) {
      setName(profile.fullName)
      setPhone(profile.phone ?? '')
      setCompany(profile.companyName ?? '')
      setDisplayTitle(profile.displayTitle ?? '')
    }
  }, [profile])

  useEffect(() => {
    if (prefs) setNotifs(prefs)
  }, [prefs])

  async function handleSaveProfile() {
    if (phone && !isValidPhone(phone)) {
      setSaveMsg(t('common.invalidPhone'))
      return
    }
    setSaving(true)
    setSaveMsg('')
    try {
      await userApi.updateProfile({ fullName: name, phone: phone || undefined, companyName: company || undefined, displayTitle: displayTitle || undefined })
      refetchProfile()
      setSaveMsg(t('common.saved'))
    } catch {
      setSaveMsg(t('common.saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  async function handleAvatarSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setAvatarMsg('')
    if (!AVATAR_ALLOWED_TYPES.includes(file.type)) {
      setAvatarMsg(t('set.avatarInvalidType'))
      return
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setAvatarMsg(t('set.avatarTooLarge'))
      return
    }

    setUploadingAvatar(true)
    try {
      await userApi.uploadAvatar(file)
      refetchProfile()
      refetchAvatar()
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string })?.message
        : undefined
      setAvatarMsg(message ?? t('common.saveFailed'))
    } finally {
      setUploadingAvatar(false)
    }
  }

  async function handleSaveNotifs() {
    setSaving(true)
    setSaveMsg('')
    try {
      await userApi.updateNotificationPreferences(notifs)
      refetchPrefs()
      setSaveMsg(t('common.saved'))
    } catch {
      setSaveMsg(t('common.saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  function toggleNotif(k: keyof NotificationPreferenceResponse) {
    setNotifs((prev) => ({ ...prev, [k]: !prev[k] }))
  }

  const billingFields = [
    t('set.f_name'), t('set.f_email'), t('set.f_address'),
    t('set.f_cityState'), t('set.f_postal'), t('set.f_country'),
  ]

  const passwordFields = [t('set.f_currentPwd'), t('set.f_newPwd'), t('set.f_confirmPwd')]

  const notifItems: { k: keyof NotificationPreferenceResponse; labelKey: string; descKey: string }[] = [
    { k: 'proposalReady', labelKey: 'set.np.proposalReady.l', descKey: 'set.np.proposalReady.d' },
    { k: 'proposalReadyEmail', labelKey: 'set.np.proposalReadyEmail.l', descKey: 'set.np.proposalReadyEmail.d' },
    { k: 'stageChanges', labelKey: 'set.np.stageChanges.l', descKey: 'set.np.stageChanges.d' },
    { k: 'stageChangesEmail', labelKey: 'set.np.stageChangesEmail.l', descKey: 'set.np.stageChangesEmail.d' },
    { k: 'paymentReceipts', labelKey: 'set.np.paymentReceipts.l', descKey: 'set.np.paymentReceipts.d' },
    { k: 'paymentReceiptsEmail', labelKey: 'set.np.paymentReceiptsEmail.l', descKey: 'set.np.paymentReceiptsEmail.d' },
    { k: 'teamMessages', labelKey: 'set.np.teamMessages.l', descKey: 'set.np.teamMessages.d' },
    { k: 'productUpdates', labelKey: 'set.np.productUpdates.l', descKey: 'set.np.productUpdates.d' },
    { k: 'productUpdatesEmail', labelKey: 'set.np.productUpdatesEmail.l', descKey: 'set.np.productUpdatesEmail.d' },
  ]

  return (
    <div className="rsp-page-sm">
      <div className="rsp-grid-set" style={{ gap: 24 }}>
        {/* Tab nav */}
        <div>
          <Card pad={8}>
            {TABS.map((tab_item) => {
              const active = tab === tab_item.k
              return (
                <button key={tab_item.k} onClick={() => { setTab(tab_item.k); setSaveMsg('') }} style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                  background: active ? 'var(--blue-50)' : 'transparent', color: active ? 'var(--blue-700)' : 'var(--app-ink)',
                  border: 'none', borderRadius: 8, fontFamily: 'inherit', fontSize: 13.5, fontWeight: active ? 600 : 500,
                  cursor: 'pointer', textAlign: 'left', marginBottom: 2,
                }}>
                  <span style={{ fontSize: 16, opacity: active ? 1 : 0.6 }}>{tab_item.icon}</span>
                  {tab_item.label}
                </button>
              )
            })}
          </Card>
        </div>

        {/* Content */}
        <div>
          {tab === 'profile' && (
            <Card pad={24}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 22 }}>{t('set.profile_t')}</div>
              {/* Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid var(--app-border)' }}>
                <Avatar name={profile?.fullName ?? ''} size={64} hue={profile?.avatarHue ?? 240} src={avatarSrc} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)' }}>{profile?.fullName ?? ''}</div>
                  <div style={{ fontSize: 12, color: 'var(--app-ink2)', marginBottom: 10 }}>{profile?.email ?? ''}</div>
                  <input
                    ref={avatarInputRef} type="file" accept="image/png,image/jpeg" hidden
                    onChange={handleAvatarSelected}
                  />
                  <button
                    onClick={() => avatarInputRef.current?.click()} disabled={uploadingAvatar}
                    style={{ padding: '6px 14px', background: 'var(--ink-50)', border: '1px solid var(--app-border)', borderRadius: 7, fontFamily: 'inherit', fontSize: 12, cursor: uploadingAvatar ? 'default' : 'pointer', color: 'var(--app-ink2)' }}
                  >
                    {uploadingAvatar ? t('set.uploadingPhoto') : t('set.changePhoto')}
                  </button>
                  {avatarMsg && <div style={{ fontSize: 12, color: '#EF4444', marginTop: 8 }}>{avatarMsg}</div>}
                </div>
              </div>
              {/* Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: t('set.f_name'), value: name, setter: setName },
                  { label: t('set.f_phone'), value: phone, setter: setPhone },
                  { label: t('set.f_company_org'), value: company, setter: setCompany },
                  { label: t('set.f_title'), value: displayTitle, setter: setDisplayTitle },
                ].map((f) => (
                  <div key={f.label}>
                    <label style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 6 }}>{f.label}</label>
                    <input
                      value={f.value} onChange={(e) => f.setter(e.target.value)}
                      style={{ width: '100%', padding: '10px 14px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 9, fontFamily: 'inherit', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                ))}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                  <Button onClick={handleSaveProfile} disabled={saving}>{saving ? '…' : t('common.save')}</Button>
                  {saveMsg && <span style={{ fontSize: 13, color: saveMsg === t('common.saved') ? '#10B981' : '#EF4444' }}>{saveMsg}</span>}
                </div>
              </div>
            </Card>
          )}

          {tab === 'billing' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card pad={24}>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 18 }}>{t('set.billing_t')}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 12 }}>{t('set.paymentMethods')}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: '1px solid var(--app-border)', borderRadius: 10, marginBottom: 10 }}>
                  <div style={{ width: 40, height: 26, background: 'linear-gradient(135deg, #1a56db, #0b5fff)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>VISA</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>•••• •••• •••• 4242</div>
                    <div style={{ fontSize: 11.5, color: 'var(--app-ink2)' }}>{t('pay.expires', { d: '12/2027' })}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', background: '#ECFDF5', color: '#10B981', borderRadius: 4 }}>{t('pay.defaultBadge')}</span>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--app-ink3)', fontSize: 16 }}><Ico.more /></button>
                </div>
                <button style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px dashed var(--app-border)', borderRadius: 9, fontFamily: 'inherit', fontSize: 13, color: 'var(--app-ink2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Ico.plus style={{ fontSize: 15 }} /> {t('set.addMethod')}
                </button>
              </Card>
              <Card pad={24}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 4 }}>{t('set.billingAddress')}</div>
                <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 16 }}>{t('set.billingAddressDesc')}</div>
                <div className="rsp-grid-bill" style={{ gap: 12 }}>
                  {billingFields.map((field) => (
                    <div key={field} style={{ gridColumn: field === t('set.f_address') ? '1 / -1' : 'auto' }}>
                      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 5 }}>{field}</label>
                      <input placeholder="" style={{ width: '100%', padding: '10px 13px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 8, fontFamily: 'inherit', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 16 }}><Button>{t('set.saveAddress')}</Button></div>
              </Card>
            </div>
          )}

          {tab === 'security' && (
            <Card pad={24}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 22 }}>{t('set.sec_t')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ paddingBottom: 20, borderBottom: '1px solid var(--app-border)' }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>{t('set.changePassword')}</div>
                  <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 14 }}>{t('set.changePasswordDesc')}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {passwordFields.map((label) => (
                      <div key={label}>
                        <label style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 5 }}>{label}</label>
                        <input type="password" style={{ width: '100%', padding: '10px 14px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 9, fontFamily: 'inherit', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                      </div>
                    ))}
                    <div style={{ marginTop: 4 }}><Button>{t('set.updatePassword')}</Button></div>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--app-ink)', marginBottom: 4 }}>{t('set.tfa_full')}</div>
                  <div style={{ fontSize: 13, color: 'var(--app-ink2)', marginBottom: 14 }}>{t('set.tfaDesc')}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', border: '1px solid var(--app-border)', borderRadius: 10 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--app-ink)' }}>{t('set.authApp')}</div>
                      <div style={{ fontSize: 12, color: 'var(--app-ink3)', marginTop: 2 }}>{t('set.authAppDesc')}</div>
                    </div>
                    <Button kind="secondary" size="sm">{t('set.setup')}</Button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {tab === 'notifications' && (
            <Card pad={24}>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--app-ink)', marginBottom: 22 }}>{t('set.notifPrefs')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {notifItems.map((item, i) => (
                  <div key={item.k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0', borderBottom: i < notifItems.length - 1 ? '1px solid var(--app-border)' : 'none' }}>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--app-ink)' }}>{t(item.labelKey)}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--app-ink2)', marginTop: 2 }}>{t(item.descKey)}</div>
                    </div>
                    <Toggle on={notifs[item.k]} onToggle={() => toggleNotif(item.k)} />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                <Button onClick={handleSaveNotifs} disabled={saving}>{saving ? '…' : t('set.savePrefs')}</Button>
                {saveMsg && <span style={{ fontSize: 13, color: saveMsg === t('common.saveFailed') ? '#EF4444' : '#10B981' }}>{saveMsg}</span>}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
