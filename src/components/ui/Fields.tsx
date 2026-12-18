import { useId } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cx } from './cx'

interface FieldProps {
  label: string
  error?: string
  hint?: string
}

function describedBy(id: string, error?: string, hint?: string): string | undefined {
  const ids = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
}

function FieldShell({
  id,
  label,
  error,
  hint,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="v2-field">
      <label htmlFor={id} className="v2-label">
        {label}
      </label>
      {children}
      {hint && (
        <span id={`${id}-hint`} className="v2-hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-err`} role="alert" className="v2-error">
          {error}
        </span>
      )}
    </div>
  )
}

export function Input({
  label,
  error,
  hint,
  className,
  id,
  ...rest
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <FieldShell id={fid} label={label} error={error} hint={hint}>
      <input
        {...rest}
        id={fid}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fid, error, hint)}
        className={cx('v2-input', className)}
      />
    </FieldShell>
  )
}

export function Select({
  label,
  error,
  hint,
  className,
  id,
  children,
  ...rest
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <FieldShell id={fid} label={label} error={error} hint={hint}>
      <select
        {...rest}
        id={fid}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fid, error, hint)}
        className={cx('v2-input', className)}
      >
        {children}
      </select>
    </FieldShell>
  )
}

export function Textarea({
  label,
  error,
  hint,
  className,
  id,
  ...rest
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <FieldShell id={fid} label={label} error={error} hint={hint}>
      <textarea
        {...rest}
        id={fid}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fid, error, hint)}
        className={cx('v2-input', className)}
      />
    </FieldShell>
  )
}
