import type { ComponentPropsWithoutRef } from 'react'
import { cx } from './cx'

export function Card({ flat = false, className, ...rest }: ComponentPropsWithoutRef<'div'> & { flat?: boolean }) {
  return <div className={cx('ui-card', flat && 'ui-card--flat', className)} {...rest} />
}
