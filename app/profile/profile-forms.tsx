'use client'
import { useActionState } from 'react'
import { deleteMyAccount, resendVerification, updatePassword, updateProfile } from '../actions'
import { Button, Field, Input } from '../ds'

type State = { error?: string; ok?: string } | null

export function AccountForm({ name, email }: { name: string; email: string }) {
  const [s, a, pending] = useActionState(updateProfile, null as State)
  return (<form action={a} className="m-stack auth-form">
    <Field id="acc-name" label="الاسم">
      <Input id="acc-name" name="name" type="text" autoComplete="name" defaultValue={name} maxLength={80} required />
    </Field>
    <Field id="acc-email" label="الإيميل">
      <Input id="acc-email" name="email" type="email" autoComplete="email" defaultValue={email} spellCheck={false} required />
    </Field>
    <Field id="acc-pass" label="الباسورد الحالي" hint="مطلوب بس لو غيّرت الإيميل.">
      <Input id="acc-pass" name="password" type="password" autoComplete="current-password" />
    </Field>
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    {s?.ok && <p className="m-note m-note--success" role="status">{s.ok}</p>}
    <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بنحفظ…' : 'احفظ البيانات'}</Button>
  </form>)
}

export function ResendVerification() {
  const [s, a, pending] = useActionState(resendVerification, null as State)
  return (<form action={a} className="m-stack auth-form">
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    {s?.ok && <p className="m-note m-note--success" role="status">{s.ok}</p>}
    <Button type="submit" variant="secondary" block disabled={pending}>{pending ? 'بنبعت…' : 'ابعت لينك تأكيد'}</Button>
  </form>)
}

export function PasswordForm() {
  const [s, a, pending] = useActionState(updatePassword, null as State)
  return (<form action={a} className="m-stack auth-form">
    <Field id="pw-current" label="الباسورد الحالي">
      <Input id="pw-current" name="current" type="password" autoComplete="current-password" required />
    </Field>
    <Field id="pw-new" label="الباسورد الجديد" hint="10 حروف على الأقل.">
      <Input id="pw-new" name="password" type="password" autoComplete="new-password" minLength={10} required />
    </Field>
    <Field id="pw-confirm" label="الباسورد الجديد تاني">
      <Input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
    </Field>
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    {s?.ok && <p className="m-note m-note--success" role="status">{s.ok}</p>}
    <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بنحفظ…' : 'غيّر الباسورد'}</Button>
  </form>)
}

export function DeleteAccount() {
  const [s, a, pending] = useActionState(deleteMyAccount, null as State)
  return (<form action={a} className="m-stack auth-form">
    <Field id="del-pass" label="الباسورد">
      <Input id="del-pass" name="password" type="password" autoComplete="current-password" required />
    </Field>
    <label className="check"><input type="checkbox" required /> فاهم إن الحساب و تقدمي في المجالات هيتمسحوا و مفيش رجوع</label>
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    <Button type="submit" variant="danger" block disabled={pending}>{pending ? 'بنمسح…' : 'احذف الحساب نهائي'}</Button>
  </form>)
}
