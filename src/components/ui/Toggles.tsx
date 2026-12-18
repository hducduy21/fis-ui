import type { InputHTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'

type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode }

export function Checkbox({ label, className, ...rest }: ToggleProps) {
  return (
    <label className={cx('v2-check', className)}>
      <input {...rest} type="checkbox" />
      <span>{label}</span>
    </label>
  )
}

/** Native checkbox with role=switch; the label wraps it so the hit area is >= 44 px. */
export function Switch({ label, className, ...rest }: ToggleProps) {
  return (
    <label className={cx('v2-check', className)}>
      <input {...rest} type="checkbox" role="switch" className="v2-switch" />
      <span>{label}</span>
    </label>
  )
}
