'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { requestPasswordReset } from '../actions'
import { AuthShell } from '../auth-shell'

export default function Forgot() {
  const [s, a, pending] = useActionState(requestPasswordReset, null as { error?: string; ok?: string } | null)
  return (
    <AuthShell
      title="نسيت الباسورد"
      lede="اكتب إيميل حسابك و هنبعتلك لينك تعمل بيه باسورد جديد. اللينك صالح لمدة ساعة و بيشتغل مرة واحدة."
      footer={<>فاكر الباسورد؟ <Link href="/login">ادخل</Link></>}
    >
      {s?.ok ? (<>
        <p className="ok-note" role="status">{s.ok}</p>
        <p className="fineprint">لو مفيش رسالة وصلت، بص في مجلد الـ spam، و اتأكد إن الإيميل اللي كتبته هو اللي سجلت بيه.</p>
        <p><Link className="btn quiet" href="/login">رجوع للدخول</Link></p>
      </>) : (
        <form action={a} className="stack">
          <label>الإيميل
            <input name="email" type="email" autoComplete="email" spellCheck={false} required />
          </label>
          {s?.error && <p className="err" role="alert">{s.error}</p>}
          <button className="btn" disabled={pending}>{pending ? 'بنبعت…' : 'ابعت لينك'}</button>
        </form>
      )}
    </AuthShell>
  )
}
