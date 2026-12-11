'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { confirmEmail, resetPassword } from '../actions'

export function ResetForm({ token }: { token: string }) {
  const [s, a, pending] = useActionState(resetPassword, null as { error?: string; ok?: string } | null)
  if (s?.ok) return (<>
    <p className="ok-note" role="status">{s.ok}</p>
    <p><Link className="btn" href="/login">ادخل</Link></p>
  </>)
  return (
    <form action={a} className="stack">
      <input type="hidden" name="token" value={token} />
      <label>الباسورد الجديد
        <input name="password" type="password" autoComplete="new-password" minLength={10} required />
        <span className="fineprint">10 حروف على الأقل.</span>
      </label>
      {s?.error && <p className="err" role="alert">{s.error}</p>}
      <button className="btn" disabled={pending}>{pending ? 'بنغيّر…' : 'غيّر الباسورد'}</button>
    </form>
  )
}

export function ConfirmForm({ token }: { token: string }) {
  const [s, a, pending] = useActionState(confirmEmail, null as { error?: string; ok?: string } | null)
  if (s?.ok) return (<>
    <p className="ok-note" role="status">{s.ok}</p>
    <p><Link className="btn" href="/">روح لطريقي</Link></p>
  </>)
  return (
    <form action={a} className="stack">
      <input type="hidden" name="token" value={token} />
      {s?.error && <p className="err" role="alert">{s.error}</p>}
      <button className="btn" disabled={pending}>{pending ? 'بنأكد…' : 'أكد إيميلي'}</button>
    </form>
  )
}
