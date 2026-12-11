'use client'
import { useActionState } from 'react'
import { resetPassword } from '../actions'

export default function ResetForm({ token }: { token: string }) {
  const [s, a, pending] = useActionState(resetPassword, null as { error?: string; ok?: string } | null)
  return (<form action={a} className="stack">
    <input type="hidden" name="token" value={token} />
    <label>الباسورد الجديد (10 حروف على الأقل)<input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
    <label>الباسورد الجديد تاني<input name="confirm" type="password" autoComplete="new-password" minLength={10} required /></label>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    <button className="btn" disabled={pending}>{pending ? 'بنحفظ…' : 'احفظ الباسورد'}</button>
    <p className="fineprint">لما تحفظ، كل الأجهزة اللي كانت داخلة بحسابك هتخرج، و انت هتكمل داخل من هنا.</p>
  </form>)
}
