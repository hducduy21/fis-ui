import type { HTMLAttributes, TableHTMLAttributes } from 'react'
import { cx } from './cx'

/** Scrollable table wrapper; pass real thead/tbody/th children. */
export function Table({ className, children, ...rest }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="v2-table-wrap">
      <table {...rest} className={cx('v2-table', className)}>
        {children}
      </table>
    </div>
  )
}

export function TableCaption(props: HTMLAttributes<HTMLElement>) {
  return <caption {...props} className={cx('sr-only', props.className)} />
}
