'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { requestReset } from '../actions'
import { AuthShell } from '../auth-shell'

export default function Forgot() {
  const [s, a, pending] = useActionState(requestReset, null as { error?: string; ok?: string } | null)
  return (
    <AuthShell
      title="نسيت الباسورد"
      lede="اكتب الإيميل اللي سجّلت بيه، و لو هو عندنا هيوصلك لينك تغيّر منه الباسورد."
      footer={<>فاكر الباسورد؟ <Link href="/login">ادخل</Link></>}
    >
      <form action={a} className="stack">
        <label>الإيميل
          <input name="email" type="email" autoComplete="email" spellCheck={false} required />
        </label>
        {s?.error && <p className="err" role="alert">{s.error}</p>}
        {s?.ok && <p className="ok-note" role="status">{s.ok}</p>}
        <button className="btn" disabled={pending}>{pending ? 'بنبعت…' : 'ابعت لينك التغيير'}</button>
      </form>
    </AuthShell>
  )
}
