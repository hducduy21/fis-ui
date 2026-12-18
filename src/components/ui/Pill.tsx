import type { HTMLAttributes } from 'react'
import { cx } from './cx'

export type PillTone = 'blue' | 'amber' | 'green' | 'violet' | 'red' | 'gray'

export function Pill({
  tone = 'gray',
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { tone?: PillTone }) {
  return <span {...rest} className={cx('v2-pill', `v2-pill-${tone}`, className)} />
}
