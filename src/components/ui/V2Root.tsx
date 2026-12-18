import type { HTMLAttributes } from 'react'
import { cx } from './cx'

/** Scope root for UI v2: tokens and components only apply inside it. Used by the customer shell only. */
export function V2Root({
  className,
  dark,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { dark?: boolean }) {
  return <div {...rest} className={cx('v2', dark && 'v2-dark', className)} />
}
