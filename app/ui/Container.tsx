import type { ComponentPropsWithoutRef } from 'react'
import { cx } from './cx'

export function Container({ text = false, className, ...rest }: ComponentPropsWithoutRef<'div'> & { text?: boolean }) {
  return <div className={cx('ui-container', text && 'ui-container--text', className)} {...rest} />
}
