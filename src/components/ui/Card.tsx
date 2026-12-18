import type { HTMLAttributes } from 'react'
import { cx } from './cx'

export function Card({
  padded,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { padded?: boolean }) {
  return <div {...rest} className={cx('v2-card', padded && 'v2-card-pad', className)} />
}
