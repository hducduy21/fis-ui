import type { HTMLAttributes } from 'react'
import { cx } from './cx'
import { V2Context } from './v2Context'

const DARK = { dark: true }
const LIGHT = { dark: false }

/** Scope root for UI v2: tokens and components only apply inside it. Used by the customer shell only. */
export function V2Root({
  className,
  dark,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { dark?: boolean }) {
  return (
    <V2Context.Provider value={dark ? DARK : LIGHT}>
      <div {...rest} className={cx('v2', dark && 'v2-dark', className)} />
    </V2Context.Provider>
  )
}
