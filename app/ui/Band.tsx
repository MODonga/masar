import type { ComponentPropsWithoutRef } from 'react'
import { cx } from './cx'

export type BandTone = 'warm' | 'bone' | 'paper' | 'dark'

/** One full-bleed strip. A page has at most one warm band and at most one dark band. */
export function Band({ tone = 'warm', className, ...rest }: ComponentPropsWithoutRef<'section'> & { tone?: BandTone }) {
  return <section className={cx('ui-band', tone !== 'warm' && `ui-band--${tone}`, className)} {...rest} />
}
