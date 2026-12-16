import { useState, useRef, type JSX } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card, Button, Ico, Avatar } from '../../components/shared'
import { avatarUploadErrorMessage } from '../../data/uploadErrors'
import { useAvatar } from '../../hooks/useAvatar'
import { userApi } from '../../api/user'
import { useUserProfile } from '../../auth/UserProfileContext'
import { NotificationPreferences } from '../../components/settings/NotificationPreferences'
import type { TFn } from '../../data/i18n'
import { TEXT_MAX, fieldErrorsOf, isValidAccountPhone, localizeFieldErrors } from '../../data/authRules'

const AVATAR_MAX_BYTES = 5 * 1024 * 1024
const AVATAR_ALLOWED_TYPES = ['image/png', 'image/jpeg']

type Tab = 'profile' | 'security' | 'notifications'

export function ScreenSettings({ t }: { t: TFn }) {
  // The tab lives in the URL: emails link to `/app/settings?tab=notifications`.
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab: Tab = tabParam === 'security' || tabParam === 'notifications' ? tabParam : 'profile'
  const { profile, refetch: refetchProfile } = useUserProfile()
  const { src: avatarSrc, refetch: refetchAvatar } = useAvatar(profile?.id, profile?.avatarUrl)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [displayTitle, setDisplayTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [avatarMsg, setAvatarMsg] = useState('')
  const avatarInputRef = useRef<HTMLInputElement>(null)

  const TABS: { k: Tab; label: string; icon: JSX.Element }[] = [
    { k: 'profile', label: t('set.tab_profile'), icon: <Ico.cog /> },
    { k: 'security', label: t('set.tab_security'), icon: <Ico.shield /> },
    { k: 'notifications', label: t('set.tab_notif'), icon: <Ico.bell /> },
  ]

  // Fill the form whenever a (new) profile object arrives (adjust state during render).
  const [syncedProfile, setSyncedProfile] = useState<typeof profile>(null)
  if (profile && profile !== syncedProfile) {
    setSyncedProfile(profile)
    setName(profile.fullName)
    setPhone(profile.phone ?? '')
    setCompany(profile.companyName ?? '')
    setDisplayTitle(profile.displayTitle ?? '')
  }

  async function handleSaveProfile() {
    if (phone && !isValidAccountPhone(phone)) {
      setSaveMsg(t('common.invalidAccountPhone'))
      return
    }
    setSaving(true)
    setSaveMsg('')
    setFieldErrors({})
    try {
      await userApi.updateProfile({ fullName: name, phone: phone || undefined, companyName: company || undefined, displayTitle: displayTitle || undefined })
      refetchProfile()
      setSaveMsg(t('common.saved'))
    } catch (err) {
      setFieldErrors(localizeFieldErrors(fieldErrorsOf(err), t))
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
      setAvatarMsg(avatarUploadErrorMessage(err, t))
    } finally {
      setUploadingAvatar(false)
    }
  }

  const passwordFields = [t('set.f_currentPwd'), t('set.f_newPwd'), t('set.f_confirmPwd')]

  return (
    <div className="rsp-page-sm">
      <div className="rsp-grid-set" style={{ gap: 24 }}>
        {/* Tab nav */}
        <div>
          <Card pad={8}>
            {TABS.map((tab_item) => {
              const active = tab === tab_item.k
              return (
                <button key={tab_item.k} onClick={() => { setSearchParams(tab_item.k === 'profile' ? {} : { tab: tab_item.k }, { replace: true }); setSaveMsg('') }} style={{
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
                  {avatarMsg && <div role="alert" style={{ fontSize: 12, color: '#EF4444', marginTop: 8 }}>{avatarMsg}</div>}
                </div>
              </div>
              {/* Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { key: 'fullName', label: t('set.f_name'), value: name, setter: setName, max: TEXT_MAX },
                  { key: 'phone', label: t('set.f_phone'), value: phone, setter: setPhone, max: 20 },
                  { key: 'companyName', label: t('set.f_company_org'), value: company, setter: setCompany, max: TEXT_MAX },
                  { key: 'displayTitle', label: t('set.f_title'), value: displayTitle, setter: setDisplayTitle, max: TEXT_MAX },
                ].map((f) => (
                  <div key={f.label}>
                    <label htmlFor={`set-${f.key}`} style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--app-ink)', display: 'block', marginBottom: 6 }}>{f.label}</label>
                    <input
                      id={`set-${f.key}`} maxLength={f.max}
                      aria-invalid={fieldErrors[f.key] ? true : undefined}
                      aria-describedby={fieldErrors[f.key] ? `set-err-${f.key}` : undefined}
                      value={f.value} onChange={(e) => f.setter(e.target.value)}
                      style={{ width: '100%', padding: '10px 14px', background: 'var(--ink-50)', color: 'var(--app-ink)', border: '1px solid var(--app-border)', borderRadius: 9, fontFamily: 'inherit', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    />
                    {fieldErrors[f.key] && (
                      <div id={`set-err-${f.key}`} role="alert" style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{fieldErrors[f.key]}</div>
                    )}
                  </div>
                ))}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                  <Button onClick={handleSaveProfile} disabled={saving}>{saving ? '…' : t('common.save')}</Button>
                  {saveMsg && <span style={{ fontSize: 13, color: saveMsg === t('common.saved') ? '#10B981' : '#EF4444' }}>{saveMsg}</span>}
                </div>
              </div>
            </Card>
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
            <NotificationPreferences t={t} email={profile?.email ?? ''} />
          )}
        </div>
      </div>
    </div>
  )
}
