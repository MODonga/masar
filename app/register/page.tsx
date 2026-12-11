'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { register } from '../actions'
import { AuthShell } from '../auth-shell'
import { Button, Field, Input } from '../ds'

export default function Register() {
  const [s, a, pending] = useActionState(register, null as { error?: string } | null)
  return (
    <AuthShell
      title="اعمل حساب جديد"
      lede="الحساب بيفتحلك التقدم و الاختبارات. اختار مجالك بعد كده، و ابدأ من أول محطة."
      footer={<>عندك حساب بالفعل؟ <Link href="/login">ادخل</Link></>}
    >
      <form action={a} className="m-stack auth-form">
        <Field id="reg-name" label="الاسم">
          <Input id="reg-name" name="name" type="text" autoComplete="name" required />
        </Field>
        <Field id="reg-email" label="الإيميل">
          <Input id="reg-email" name="email" type="email" autoComplete="email" spellCheck={false} required />
        </Field>
        <Field id="reg-pass" label="الباسورد" hint="10 حروف على الأقل.">
          <Input id="reg-pass" name="password" type="password" autoComplete="new-password" minLength={10} required />
        </Field>
        {s?.error && <p className="m-err" role="alert">{s.error}</p>}
        <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بنعمل الحساب…' : 'اعمل الحساب'}</Button>
        <p className="m-fine">هنبعتلك لينك تأكيد على الإيميل. التأكيد مش شرط للاستخدام، بس بيخليك تقدر تستعيد الباسورد لو نسيت.</p>
      </form>
    </AuthShell>
  )
}
