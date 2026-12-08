import type { ReactNode } from 'react'
import { cx } from './cx'

export type BadgeTone = 'outline' | 'solid' | 'filled' | 'muted'

/** A short state word: counts, lesson kind, locked/current. Never a sentence. */
export function Badge({ tone = 'outline', className, children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  // The modifier is built outside the className expression so scripts/check-classes.mjs reads
  // only real class tokens from the markup.
  const toneClass = tone === 'outline' ? '' : `ui-badge--${tone}`
  return <span className={cx('ui-badge', toneClass, className)}>{children}</span>
}
