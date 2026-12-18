import type { EmailLanguage, NotificationPreferenceResponse } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { useNotificationPreferences } from '../../hooks/useNotificationPreferences'
import { Button, Card } from '../shared'
import { Toggle } from './Toggle'

type Switch = Exclude<keyof NotificationPreferenceResponse, 'emailLanguage'>

const CATEGORIES: { key: string; inApp: Switch; email?: Switch }[] = [
  { key: 'progress', inApp: 'stageChanges', email: 'stageChangesEmail' },
  { key: 'payments', inApp: 'paymentReceipts', email: 'paymentReceiptsEmail' },
  { key: 'messages', inApp: 'teamMessages', email: 'teamMessagesEmail' },
  { key: 'product', inApp: 'productUpdates', email: 'productUpdatesEmail' },
]

const COLUMNS = 'sm:grid sm:grid-cols-[minmax(0,1fr)_72px_72px] sm:items-center sm:gap-3'

/** Notification switches and email language of the signed-in user (customer and admin Settings). */
export function NotificationPreferences({
  t,
  email,
  admin = false,
}: {
  t: TFn
  /** Account email the notification emails go to. */
  email: string
  admin?: boolean
}) {
  const { values, loading, failed, refetch, dirty, saveState, languageRejected, change, save } =
    useNotificationPreferences()
  const disabled = !values || saveState === 'saving'

  function cell(key: Switch | undefined, category: string, channel: 'inApp' | 'email') {
    const channelName = t(`set.pref.${channel}`)
    return (
      <div className="flex items-center gap-2 sm:justify-center">
        {key ? (
          <Toggle
            on={values?.[key] ?? false}
            onToggle={() => change({ [key]: !values?.[key] })}
            label={`${category}: ${channelName}`}
            disabled={disabled}
          />
        ) : (
          <span className="inline-block w-11 text-center text-(--app-ink2)">
            <span aria-hidden="true">—</span>
            <span className="sr-only">{`${category}: ${t('set.pref.noEmail')}`}</span>
          </span>
        )}
        <span aria-hidden="true" className="text-[12.5px] text-(--app-ink2) sm:hidden">
          {channelName}
        </span>
      </div>
    )
  }

  return (
    <Card pad={24}>
      <h2 className="m-0 mb-5 text-base font-bold text-(--app-ink)">{t('set.notifPrefs')}</h2>

      {failed && !loading && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center gap-3 text-[13px] text-(--accent-rose)"
        >
          <span>{t('set.notifLoadFailed')}</span>
          <Button kind="secondary" size="sm" onClick={refetch}>
            {t('common.retry')}
          </Button>
        </div>
      )}
      {loading && (
        <div role="status" className="mb-3 text-[13px] text-(--app-ink2)">
          {t('set.notifLoading')}
        </div>
      )}

      <div
        aria-hidden="true"
        className={`hidden text-[12px] font-semibold text-(--app-ink2) ${COLUMNS}`}
      >
        <span>{t('set.pref.category')}</span>
        <span className="text-center">{t('set.pref.inApp')}</span>
        <span className="text-center">{t('set.pref.email')}</span>
      </div>

      {CATEGORIES.map((c) => {
        const name = t(`set.pref.${c.key}.l`)
        const description = c.key === 'progress' && admin ? 'dAdmin' : 'd'
        return (
          <div key={c.key} className={`border-b border-(--app-border) py-4 ${COLUMNS}`}>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-(--app-ink)">{name}</div>
              <div className="mt-0.5 text-[12.5px] text-(--app-ink2)">
                {t(`set.pref.${c.key}.${description}`)}
              </div>
            </div>
            <div className="mt-3 flex gap-6 sm:contents">
              {cell(c.inApp, name, 'inApp')}
              {cell(c.email, name, 'email')}
            </div>
          </div>
        )
      })}

      <div className="mt-4">
        <label
          htmlFor="pref-email-language"
          className="mb-1.5 block text-[12.5px] font-semibold text-(--app-ink)"
        >
          {t('set.pref.language')}
        </label>
        <select
          id="pref-email-language"
          value={values?.emailLanguage ?? 'vi'}
          disabled={disabled}
          onChange={(e) => change({ emailLanguage: e.target.value as EmailLanguage })}
          aria-invalid={languageRejected || undefined}
          aria-describedby="pref-email-help"
          className="w-full max-w-60 rounded-[9px] border border-(--app-border) bg-(--app-surface) px-3 py-2.5 font-[inherit] text-sm text-(--app-ink)"
        >
          {/* Language names stay in their own language. */}
          <option value="vi">Tiếng Việt</option>
          <option value="en">English</option>
        </select>
        <div id="pref-email-help" className="mt-1.5 text-[12.5px] wrap-anywhere text-(--app-ink2)">
          {t('set.pref.languageHelp', { email })}
          {languageRejected && (
            <span className="mt-1 block text-(--accent-rose)">{t('set.pref.languageInvalid')}</span>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onClick={() => void save()} disabled={disabled || !dirty}>
          {saveState === 'saving' ? t('set.pref.saving') : t('set.savePrefs')}
        </Button>
        {saveState === 'saved' && (
          <span role="status" className="text-[13px] text-(--stage-handover)">
            {t('common.saved')}
          </span>
        )}
        {saveState === 'error' && (
          <span role="alert" className="text-[13px] text-(--accent-rose)">
            {t('common.saveFailed')}
          </span>
        )}
      </div>
    </Card>
  )
}
