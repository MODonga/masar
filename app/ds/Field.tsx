import type { ComponentPropsWithoutRef, ReactNode } from 'react'

// One input, one label, one hint. The label is bound by id so a screen reader gets the same
// words a sighted reader does, and an error is announced rather than coloured in.
export function Field({ id, label, hint, error, children }: {
  id: string; label: ReactNode; hint?: ReactNode; error?: ReactNode; children: ReactNode
}) {
  return (
    <div className="m-field">
      <label className="m-label" htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="m-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="m-err" id={`${id}-err`} role="alert">{error}</p>}
    </div>
  )
}

export function Input({ className, ...rest }: ComponentPropsWithoutRef<'input'>) {
  return <input className={['m-input', className].filter(Boolean).join(' ')} {...rest} />
}

export function Textarea({ className, ...rest }: ComponentPropsWithoutRef<'textarea'>) {
  return <textarea className={['m-input', className].filter(Boolean).join(' ')} {...rest} />
}

export function Select({ className, children, ...rest }: ComponentPropsWithoutRef<'select'>) {
  return <select className={['m-input', className].filter(Boolean).join(' ')} {...rest}>{children}</select>
}
