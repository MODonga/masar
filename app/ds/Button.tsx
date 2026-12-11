import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

// The four button variants the system allows, and one size below the default. A page picks a
// variant; it never writes a colour. `block` is for a phone-width action that owns its row.
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

type Base = { variant?: ButtonVariant; size?: 'md' | 'sm'; block?: boolean; icon?: ReactNode; children: ReactNode }

function cls(variant: ButtonVariant, size: 'md' | 'sm', block?: boolean, extra?: string) {
  return ['m-btn', `m-btn--${variant}`, size === 'sm' && 'm-btn--sm', block && 'm-btn--block', extra].filter(Boolean).join(' ')
}

export function Button({ variant = 'primary', size = 'md', block, icon, children, className, type = 'button', ...rest }:
  Base & ComponentPropsWithoutRef<'button'>) {
  return <button type={type} className={cls(variant, size, block, className)} {...rest}>
    {icon && <span className="m-btn__icon">{icon}</span>}{children}
  </button>
}

export function ButtonLink({ variant = 'secondary', size = 'md', block, icon, children, className, ...rest }:
  Base & ComponentPropsWithoutRef<typeof Link>) {
  return <Link className={cls(variant, size, block, className)} {...rest}>
    {icon && <span className="m-btn__icon">{icon}</span>}{children}
  </Link>
}
