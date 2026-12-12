'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { login } from '../actions'
import { AuthShell } from '../auth-shell'
import { Button, Field, Input } from '../ds'

export default function Login() {
  const [s, a, pending] = useActionState(login, null as { error?: string } | null)
  return (
    <AuthShell
      title="دخول لحسابك"
      lede="سجّل دخولك و كمّل من المحطة اللي وقفت عندها."
      footer={<>لسه معندكش حساب؟ <Link href="/register">اعمل حساب جديد</Link></>}
    >
      <form action={a} className="m-stack auth-form">
        <Field id="login-email" label="الإيميل">
          <Input id="login-email" name="email" type="email" autoComplete="email" spellCheck={false} required />
        </Field>
        <Field id="login-pass" label="الباسورد">
          <Input id="login-pass" name="password" type="password" autoComplete="current-password" required />
        </Field>
        <p className="m-fine"><Link href="/forgot">نسيت الباسورد؟</Link></p>
        {s?.error && <p className="m-err" role="alert">{s.error}</p>}
        <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بندخلك…' : 'ادخل'}</Button>
      </form>
    </AuthShell>
  )
}
