'use client'
import { useActionState } from 'react'
import { confirmEmail } from '../actions'

export default function VerifyForm({ token }: { token: string }) {
  const [s, a, pending] = useActionState(confirmEmail, null as { error?: string; ok?: string } | null)
  return (<form action={a} className="stack">
    <input type="hidden" name="token" value={token} />
    <p>اضغط على الزر و الإيميل هيتحسب متأكد على حسابك.</p>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    <button className="btn" disabled={pending}>{pending ? 'بنأكد…' : 'أكّد الإيميل'}</button>
    <p className="fineprint">مش انت اللي طلبت اللينك؟ اتجاهله، الحساب مش هيتأثر.</p>
  </form>)
}
