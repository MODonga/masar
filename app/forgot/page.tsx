'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { requestPasswordReset } from '../actions'
import { AuthShell } from '../auth-shell'
import { Button, Field, Input } from '../ds'

export default function Forgot() {
  const [s, a, pending] = useActionState(requestPasswordReset, null as { error?: string; ok?: string } | null)
  return (
    <AuthShell
      title="نسيت الباسورد"
      lede="اكتب إيميل حسابك و هنبعتلك لينك تعمل بيه باسورد جديد. اللينك صالح لمدة ساعة و بيشتغل مرة واحدة."
      footer={<>فاكر الباسورد؟ <Link href="/login">ادخل</Link></>}
    >
      {s?.ok ? (<>
        <p className="m-note m-note--success" role="status">{s.ok}</p>
        <p className="m-fine">لو مفيش رسالة وصلت، بص في مجلد الـ spam، و اتأكد إن الإيميل اللي كتبته هو اللي سجلت بيه.</p>
        <p><Link className="m-btn m-btn--secondary" href="/login">رجوع للدخول</Link></p>
      </>) : (
        <form action={a} className="m-stack auth-form">
          <Field id="forgot-email" label="الإيميل">
            <Input id="forgot-email" name="email" type="email" autoComplete="email" spellCheck={false} required />
          </Field>
          {s?.error && <p className="m-err" role="alert">{s.error}</p>}
          <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بنبعت…' : 'ابعت لينك'}</Button>
        </form>
      )}
    </AuthShell>
  )
}
