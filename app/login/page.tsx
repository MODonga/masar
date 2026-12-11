'use client'
import { useActionState } from 'react'
import Link from 'next/link'
import { login } from '../actions'
export default function Login() {
  const [s, a, pending] = useActionState(login, null as { error?: string } | null)
  return (<><div className="page-head"><h1>دخول</h1></div>
    <div className="panel"><form action={a} className="stack">
    <label>الإيميل<input name="email" type="email" autoComplete="email" spellCheck={false} required /></label>
    <label>الباسورد<input name="password" type="password" autoComplete="current-password" required /></label>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    <button className="btn" disabled={pending}>{pending ? 'بندخلك…' : 'ادخل'}</button>
    <p className="fineprint"><Link href="/forgot">نسيت الباسورد؟</Link></p></form></div></>)
}
