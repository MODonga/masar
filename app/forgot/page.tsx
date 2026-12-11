'use client'
import { useActionState } from 'react'
import Link from 'next/link'
import { requestPasswordReset } from '../actions'

export default function Forgot() {
  const [s, a, pending] = useActionState(requestPasswordReset, null as { error?: string; ok?: string } | null)
  return (<>
    <div className="page-head"><div><h1>نسيت الباسورد</h1>
      <p className="lede">اكتب إيميل حسابك و هنبعتلك لينك تعمل بيه باسورد جديد. اللينك صالح لمدة ساعة و بيشتغل مرة واحدة.</p></div></div>
    <div className="panel">
      {s?.ok ? (<>
        <p className="ok" role="status">{s.ok}</p>
        <p className="fineprint">لو مفيش رسالة وصلت، بص في مجلد الـ spam، و اتأكد إن الإيميل اللي كتبته هو اللي سجلت بيه.</p>
        <p><Link className="btn quiet" href="/login">رجوع للدخول</Link></p>
      </>) : (<form action={a} className="stack">
        <label>الإيميل<input name="email" type="email" autoComplete="email" spellCheck={false} required /></label>
        {s?.error && <p className="err" role="alert">{s.error}</p>}
        <button className="btn" disabled={pending}>{pending ? 'بنبعت…' : 'ابعت لينك'}</button>
        <p className="fineprint">فاكر الباسورد؟ <Link href="/login">ادخل من هنا</Link></p>
      </form>)}
    </div></>)
}
