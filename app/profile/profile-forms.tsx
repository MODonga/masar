'use client'
import { useActionState } from 'react'
import { updateProfile, updatePassword, deleteMyAccount, resendVerification } from '../actions'

type State = { error?: string; ok?: string } | null

export function AccountForm({ name, email }: { name: string; email: string }) {
  const [s, a, pending] = useActionState(updateProfile, null as State)
  return (<form action={a} className="stack">
    <label>الاسم<input name="name" type="text" autoComplete="name" defaultValue={name} maxLength={80} required /></label>
    <label>الإيميل<input name="email" type="email" autoComplete="email" defaultValue={email} spellCheck={false} required /></label>
    <label>الباسورد الحالي (مطلوب لو غيّرت الإيميل)<input name="password" type="password" autoComplete="current-password" /></label>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    {s?.ok && <p className="ok" role="status">{s.ok}</p>}
    <button className="btn quiet" disabled={pending}>{pending ? 'بنحفظ…' : 'احفظ البيانات'}</button>
  </form>)
}

export function ResendVerification() {
  const [s, a, pending] = useActionState(resendVerification, null as State)
  return (<form action={a}>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    {s?.ok && <p className="ok" role="status">{s.ok}</p>}
    <button className="btn quiet" disabled={pending}>{pending ? 'بنبعت…' : 'ابعت لينك تأكيد'}</button>
  </form>)
}

export function PasswordForm() {
  const [s, a, pending] = useActionState(updatePassword, null as State)
  return (<form action={a} className="stack">
    <label>الباسورد الحالي<input name="current" type="password" autoComplete="current-password" required /></label>
    <label>الباسورد الجديد (10 حروف على الأقل)<input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
    <label>الباسورد الجديد تاني<input name="confirm" type="password" autoComplete="new-password" minLength={10} required /></label>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    {s?.ok && <p className="ok" role="status">{s.ok}</p>}
    <button className="btn quiet" disabled={pending}>{pending ? 'بنحفظ…' : 'غيّر الباسورد'}</button>
  </form>)
}

export function DeleteAccount() {
  const [s, a, pending] = useActionState(deleteMyAccount, null as State)
  return (<form action={a} className="stack">
    <label>الباسورد<input name="password" type="password" autoComplete="current-password" required /></label>
    <label className="check"><input type="checkbox" required /> فاهم إن الحساب و تقدمي في المجالات هيتمسحوا و مفيش رجوع</label>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    <button className="btn quiet" disabled={pending}>{pending ? 'بنمسح…' : 'احذف الحساب'}</button>
  </form>)
}
