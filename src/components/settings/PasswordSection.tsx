import { useState } from 'react'
import { REGISTER_PASSWORD_MIN } from '../../data/authRules'
import type { TFn } from '../../data/i18n'
import { Button, Card, Input } from '../ui'

/**
 * Change-password card (UI v2, US-84). The contract has no change-password endpoint, so as before
 * the form only validates locally and nothing is sent or saved.
 */
export function PasswordSection({ t }: { t: TFn }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{ next?: string; confirm?: string }>({})

  function submit() {
    const e: { next?: string; confirm?: string } = {}
    if (next.length < REGISTER_PASSWORD_MIN) e.next = t('register.errorShortPwd')
    if (confirm !== next) e.confirm = t('register.errorPwdMismatch')
    setErrors(e)
  }

  return (
    <Card padded className="p-[30px]">
      <h2 className="m-0 text-lg font-bold text-(--v2-ink)">{t('set.changePassword')}</h2>
      <p className="mt-1 mb-5 text-(--v2-ink3)">{t('set.changePasswordDesc')}</p>
      <div className="flex max-w-[420px] flex-col gap-4">
        <Input
          label={t('set.f_currentPwd')}
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <Input
          label={t('set.f_newPwd')}
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          error={errors.next}
        />
        <Input
          label={t('set.f_confirmPwd')}
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />
        <div>
          <Button onClick={submit}>{t('set.updatePassword')}</Button>
        </div>
      </div>
    </Card>
  )
}
