'use client'
import { useActionState } from 'react'
import { changePassword, deleteAccount, resendVerification, updateName } from '../actions'

type State = { error?: string; ok?: string } | null

export function NameForm({ name }: { name: string }) {
  const [s, a, pending] = useActionState(updateName, null as State)
  return (
    <form action={a} className="stack">
      <label>الاسم
        <input name="name" type="text" autoComplete="name" defaultValue={name} maxLength={80} required />
      </label>
      {s?.error && <p className="err" role="alert">{s.error}</p>}
      {s?.ok && <p className="ok-note" role="status">{s.ok}</p>}
      <button className="btn" disabled={pending}>{pending ? 'بنحفظ…' : 'احفظ الاسم'}</button>
    </form>
  )
}

export function ResendVerify({ verified }: { verified: boolean }) {
  const [s, a, pending] = useActionState(async () => resendVerification(), null as State)
  if (verified) return <p className="fineprint">إيميلك متأكد.</p>
  return (
    <form action={a} className="stack-inline">
      {s?.error && <p className="err" role="alert">{s.error}</p>}
      {s?.ok && <p className="ok-note" role="status">{s.ok}</p>}
      <button className="btn quiet" disabled={pending}>{pending ? 'بنبعت…' : 'ابعت لينك تأكيد تاني'}</button>
    </form>
  )
}

export function PasswordForm() {
  const [s, a, pending] = useActionState(changePassword, null as State)
  return (
    <form action={a} className="stack">
      <label>الباسورد الحالي
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>الباسورد الجديد
        <input name="password" type="password" autoComplete="new-password" minLength={10} required />
        <span className="fineprint">10 حروف على الأقل. تغييره بيقفل أي جلسة قديمة.</span>
      </label>
      {s?.error && <p className="err" role="alert">{s.error}</p>}
      {s?.ok && <p className="ok-note" role="status">{s.ok}</p>}
      <button className="btn" disabled={pending}>{pending ? 'بنغيّر…' : 'غيّر الباسورد'}</button>
    </form>
  )
}

// deleteAccount only ever returns an error (success redirects), so its state type is narrowed here.
const deleteAction = deleteAccount as (state: State, fd: FormData) => Promise<State>

export function DeleteForm() {
  const [s, a, pending] = useActionState(deleteAction, null as State)
  return (
    <form action={a} className="stack">
      <label>الباسورد
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <label>اكتب كلمة «حذف» للتأكيد
        <input name="confirm" type="text" autoComplete="off" required />
      </label>
      {s?.error && <p className="err" role="alert">{s.error}</p>}
      <button className="btn quiet" disabled={pending}>{pending ? 'بنحذف…' : 'احذف الحساب نهائي'}</button>
      <p className="fineprint">الحذف بيشيل حسابك و تقدمك و محاولات الاختبار. مفيش رجوع بعد كده.</p>
    </form>
  )
}
