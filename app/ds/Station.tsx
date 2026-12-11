import Link from 'next/link'
import type { ReactNode } from 'react'
import { Icon } from './icons'
import { StateBadge, type StationState } from './Progress'

/** One station on the vertical rail: a marker, the connector to the next one, and the body.
    A station that is open is a link; a locked one is not a link at all, so a phone cannot tab
    into a place the server would refuse anyway. */
export function Station({ n, title, sub, state, href, meta, children }: {
  n: number
  title: ReactNode
  sub?: ReactNode
  state: StationState
  href?: string
  meta?: ReactNode
  children?: ReactNode
}) {
  const body = (
    <>
      <span className="m-st__title">{title}</span>
      {sub && <p className="m-st__sub">{sub}</p>}
      <span className="m-st__meta">
        <StateBadge state={state} />
        {meta}
        {children}
      </span>
    </>
  )
  return (
    <li className={`m-st m-st--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
      <span className="m-st__mark" aria-hidden="true">
        <span className="m-st__dot">
          {state === 'completed' ? <Icon name="check" size={18} />
            : state === 'locked' ? <Icon name="lock" size={16} />
              : state === 'current' ? <Icon name="train" size={18} />
                : state === 'failed' ? <Icon name="retry" size={16} />
                  : <span className="m-num">{n}</span>}
        </span>
        <span className="m-st__line" />
      </span>
      {href ? <Link className="m-st__body" href={href}>{body}</Link> : <div className="m-st__body">{body}</div>}
    </li>
  )
}
