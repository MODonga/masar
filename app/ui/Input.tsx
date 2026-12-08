import type { ComponentPropsWithoutRef } from 'react'
import { cx } from './cx'

export function Input({ className, ...rest }: ComponentPropsWithoutRef<'input'>) {
  return <input className={cx('ui-input', className)} {...rest} />
}

export function Select({ className, ...rest }: ComponentPropsWithoutRef<'select'>) {
  return <select className={cx('ui-select', className)} {...rest} />
}

export function Textarea({ className, ...rest }: ComponentPropsWithoutRef<'textarea'>) {
  return <textarea className={cx('ui-textarea', className)} {...rest} />
}
