import { cx } from './cx'

/** The open affordance: a drawn chevron that turns when its summary is open. */
export function Chevron({ open, className }: { open?: boolean; className?: string }) {
  return <span aria-hidden="true" className={cx('ui-chevron', className)} data-open={open ? 'true' : 'false'} />
}
