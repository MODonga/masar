import type { ComponentPropsWithoutRef, ReactNode } from 'react'

export type CardTone = 'default' | 'flat' | 'quiet' | 'featured' | 'locked'

export function Card({ tone = 'default', className, children, ...rest }:
  ComponentPropsWithoutRef<'div'> & { tone?: CardTone }) {
  const toneClass = tone === 'default' ? '' : `m-card--${tone}`
  return <div className={['m-card', toneClass, className].filter(Boolean).join(' ')} {...rest}>{children}</div>
}

/** A titled block inside a card: the title on the start side, an action on the end side. */
export function CardHead({ title, action, hint }: { title: ReactNode; action?: ReactNode; hint?: ReactNode }) {
  return (
    <div className="m-card-head">
      <div>
        <h2 className="m-card-title">{title}</h2>
        {hint && <p className="m-fine">{hint}</p>}
      </div>
      {action}
    </div>
  )
}
