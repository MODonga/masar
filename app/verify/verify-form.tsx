'use client'
import { useActionState } from 'react'
import { confirmEmail } from '../actions'
import { Button } from '../ds'

export default function VerifyForm({ token }: { token: string }) {
  const [s, a, pending] = useActionState(confirmEmail, null as { error?: string; ok?: string } | null)
  return (<form action={a} className="m-stack auth-form">
    <input type="hidden" name="token" value={token} />
    <p className="m-lede">دوس على الزرار و الإيميل هيتحسب متأكد على حسابك.</p>
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بنأكد…' : 'أكّد الإيميل'}</Button>
    <p className="m-fine">مش انت اللي طلبت اللينك؟ اتجاهله، الحساب مش هيتأثر.</p>
  </form>)
}
