import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cx } from './cx'

export type ButtonVariant = 'primary' | 'secondary' | 'dark' | 'quiet'
export type ButtonSize = 'md' | 'sm'

function classes(variant: ButtonVariant, size: ButtonSize, block: boolean, extra?: string) {
  return cx('ui-btn', `ui-btn--${variant}`, size === 'sm' && 'ui-btn--sm', block && 'ui-btn--block', extra)
}

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  block?: boolean
}

/** A form button. One primary per view; the rest are secondary or quiet. */
export function Button({ variant = 'primary', size = 'md', block = false, className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={classes(variant, size, block, className)} {...rest} />
}

type ButtonLinkProps = ComponentPropsWithoutRef<typeof Link> & {
  variant?: ButtonVariant
  size?: ButtonSize
  block?: boolean
  children: ReactNode
}

/** A navigation that looks like a button. Use it when the action is a route, not a submit. */
export function ButtonLink({ variant = 'secondary', size = 'md', block = false, className, ...rest }: ButtonLinkProps) {
  return <Link className={classes(variant, size, block, className)} {...rest} />
}
