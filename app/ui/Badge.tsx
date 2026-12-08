import type { ReactNode } from 'react'
import { cx } from './cx'

export type BadgeTone = 'outline' | 'solid' | 'filled' | 'muted'

/** A short state word: counts, lesson kind, locked/current. Never a sentence. */
export function Badge({ tone = 'outline', className, children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  return <span className={cx('ui-badge', tone !== 'outline' && `ui-badge--${tone}`, className)}>{children}</span>
}
