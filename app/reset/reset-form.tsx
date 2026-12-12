'use client'
import { useActionState } from 'react'
import { confirmEmail, resetPassword } from '../actions'
import { Button, Field, Input } from '../ds'

export default function ResetForm({ token }: { token: string }) {
  const [s, a, pending] = useActionState(resetPassword, null as { error?: string; ok?: string } | null)
  return (<form action={a} className="m-stack auth-form">
    <input type="hidden" name="token" value={token} />
    <Field id="reset-pass" label="الباسورد الجديد" hint="10 حروف على الأقل.">
      <Input id="reset-pass" name="password" type="password" autoComplete="new-password" minLength={10} required />
    </Field>
    <Field id="reset-pass2" label="الباسورد الجديد تاني">
      <Input id="reset-pass2" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
    </Field>
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بنحفظ…' : 'احفظ الباسورد'}</Button>
    <p className="m-fine">لما تحفظ، كل الأجهزة اللي كانت داخلة بحسابك هتخرج، و انت هتكمل داخل من هنا.</p>
  </form>)
}
