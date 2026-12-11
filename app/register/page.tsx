'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { register } from '../actions'
import { AuthShell } from '../auth-shell'

export default function Register() {
  const [s, a, pending] = useActionState(register, null as { error?: string } | null)
  return (
    <AuthShell
      title="اعمل حساب جديد"
      lede="الحساب بيفتحلك التقدم و الاختبارات. اختار مجالك بعد كده، و ابدأ من أول محطة."
      footer={<>عندك حساب بالفعل؟ <Link href="/login">ادخل</Link></>}
    >
      <form action={a} className="stack">
        <label>الاسم
          <input name="name" type="text" autoComplete="name" required />
        </label>
        <label>الإيميل
          <input name="email" type="email" autoComplete="email" spellCheck={false} required />
        </label>
        <label>الباسورد
          <input name="password" type="password" autoComplete="new-password" minLength={10} required />
          <span className="fineprint">10 حروف على الأقل.</span>
        </label>
        {s?.error && <p className="err" role="alert">{s.error}</p>}
        <button className="btn" disabled={pending}>{pending ? 'بنعمل الحساب…' : 'اعمل الحساب'}</button>
        <p className="fineprint">هنبعتلك لينك تأكيد على الإيميل. التأكيد مش شرط للاستخدام، بس بيخليك تقدر تستعيد الباسورد لو نسيت.</p>
      </form>
    </AuthShell>
  )
}
