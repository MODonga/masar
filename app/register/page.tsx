'use client'
import { useActionState } from 'react'
import { register } from '../actions'
export default function Register() {
  const [s, a, pending] = useActionState(register, null as { error?: string } | null)
  return (<><div className="page-head"><h1>حساب جديد</h1></div>
    <div className="panel"><form action={a} className="stack">
    <label>الاسم<input name="name" type="text" autoComplete="name" required /></label>
    <label>الإيميل<input name="email" type="email" autoComplete="email" spellCheck={false} required /></label>
    <label>الباسورد (10 حروف على الأقل)<input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    <button className="btn" disabled={pending}>{pending ? 'بنعمل الحساب…' : 'اعمل الحساب'}</button>
    <p className="fineprint">هنبعتلك لينك تأكيد على الإيميل. التأكيد مش شرط للاستخدام، بس بيخليك تقدر تستعيد الباسورد لو نسيت.</p></form></div></>)
}
