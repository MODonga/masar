import type { ReactNode } from 'react'
import { cx } from './cx'

export function Label({ htmlFor, children, className }: { htmlFor: string; children: ReactNode; className?: string }) {
  return <label htmlFor={htmlFor} className={cx('ui-label', className)}>{children}</label>
}

export function Hint({ id, children }: { id?: string; children: ReactNode }) {
  return <p id={id} className="ui-hint">{children}</p>
}

export function ErrorText({ id, children }: { id?: string; children: ReactNode }) {
  return <p id={id} role="alert" className="ui-error-text">{children}</p>
}

/**
 * Label, control, hint and error in the one arrangement the app uses.
 * The control is passed as children and gets its id from `htmlFor`.
 */
export function Field({ htmlFor, label, hint, error, hintId, errorId, children, className }: {
  htmlFor: string
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  hintId?: string
  errorId?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cx('ui-field', className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <Hint id={hintId}>{hint}</Hint> : null}
      {error ? <ErrorText id={errorId}>{error}</ErrorText> : null}
    </div>
  )
}
