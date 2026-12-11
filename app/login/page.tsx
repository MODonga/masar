'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { login } from '../actions'
import { AuthShell } from '../auth-shell'

export default function Login() {
  const [s, a, pending] = useActionState(login, null as { error?: string } | null)
  return (
    <AuthShell
      title="دخول لحسابك"
      lede="سجّل دخولك و كمّل من المحطة اللي وقفت عندها."
      footer={<>لسه معندكش حساب؟ <Link href="/register">اعمل حساب جديد</Link></>}
    >
      <form action={a} className="stack">
        <label>الإيميل
          <input name="email" type="email" autoComplete="email" spellCheck={false} required />
        </label>
        <label>الباسورد
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <p className="fineprint"><Link href="/forgot">نسيت الباسورد؟</Link></p>
        {s?.error && <p className="err" role="alert">{s.error}</p>}
        <button className="btn" disabled={pending}>{pending ? 'بندخلك…' : 'ادخل'}</button>
      </form>
    </AuthShell>
  )
}
