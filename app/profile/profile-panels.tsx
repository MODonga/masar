'use client'
import { useActionState, useEffect, useState } from 'react'
import { deleteMyAccount, resendVerification, updatePassword, updateProfile } from '../actions'
import { Button, Field, Input, Icon } from '../ds'

type State = { error?: string; ok?: string } | null
type Unit = 'account' | 'password' | 'verify' | 'delete'

// One card per unit, and only the card the reader chose is open. A password is never on screen until
// the reader is about to do something that needs one: the field lives in a small dialog that the
// action itself opens, and the dialog closes as soon as the server says the write landed.
export function ProfilePanels({ name, email, verified }: { name: string; email: string; verified: boolean }) {
  const [open, setOpen] = useState<Unit | null>('account')
  const [asking, setAsking] = useState<{ title: string; hint: string; form: string } | null>(null)
  const [password, setPassword] = useState('')

  const close = () => { setAsking(null); setPassword('') }
  useEffect(() => {
    if (!asking) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [asking])

  const toggle = (u: Unit) => setOpen(cur => (cur === u ? null : u))

  return (<>
    <div className="p-cards">
      <UnitCard id="account" open={open === 'account'} onToggle={toggle} icon="user" title="بيانات الحساب" summary="الاسم و الإيميل اللي بتدخل بيه">
        <AccountForm name={name} email={email} password={password} onAsk={() => setAsking({ title: 'تأكيد تغيير الإيميل', hint: 'تغيير الإيميل محتاج باسوردك الحالي.', form: 'account-form' })} onDone={close} />
      </UnitCard>

      <UnitCard id="password" open={open === 'password'} onToggle={toggle} icon="lock" title="الباسورد" summary="تغيير باسورد الحساب">
        <PasswordForm password={password} onAsk={() => setAsking({ title: 'تأكيد تغيير الباسورد', hint: 'اكتب باسوردك الحالي عشان نأكد إنه انت.', form: 'password-form' })} onDone={close} />
      </UnitCard>

      <UnitCard id="verify" open={open === 'verify'} onToggle={toggle} icon="shield" title="تأكيد الإيميل" summary={verified ? 'الإيميل متأكد' : 'الإيميل لسه مش متأكد'}>
        <VerifyPanel verified={verified} email={email} />
      </UnitCard>

      <UnitCard id="delete" open={open === 'delete'} onToggle={toggle} icon="flag" title="حذف الحساب" summary="إجراء نهائي، مفيش رجوع" danger>
        <DeleteForm password={password} onAsk={() => setAsking({ title: 'تأكيد حذف الحساب', hint: 'الحذف نهائي. اكتب باسوردك للتأكيد.', form: 'delete-form' })} onDone={close} />
      </UnitCard>
    </div>

    {asking && (
      <div className="p-modal" role="presentation" onClick={e => { if (e.target === e.currentTarget) close() }}>
        <div className="p-modal__box" role="dialog" aria-modal="true" aria-labelledby="p-modal-title">
          <h2 id="p-modal-title">{asking.title}</h2>
          <p className="m-fine">{asking.hint}</p>
          <Field id="p-modal-pass" label="الباسورد">
            <Input id="p-modal-pass" type="password" autoComplete="current-password" autoFocus
              value={password} onChange={e => setPassword(e.target.value)} />
          </Field>
          <div className="p-modal__actions">
            <Button variant="primary" onClick={() => {
              const form = document.getElementById(asking.form) as HTMLFormElement | null
              if (form) form.requestSubmit()
            }} disabled={password.length === 0}>تأكيد</Button>
            <Button variant="secondary" onClick={close}>إلغاء</Button>
          </div>
        </div>
      </div>
    )}
  </>)
}

function UnitCard({ id, open, onToggle, icon, title, summary, danger, children }: {
  id: Unit; open: boolean; onToggle: (u: Unit) => void; icon: 'user' | 'lock' | 'shield' | 'flag'
  title: string; summary: string; danger?: boolean; children: React.ReactNode
}) {
  return (
    <section className={`p-card${open ? ' p-card--open' : ''}${danger ? ' p-card--danger' : ''}`} aria-labelledby={`p-${id}-title`}>
      <button type="button" className="p-card__head" onClick={() => onToggle(id)} aria-expanded={open} aria-controls={`p-${id}-body`}>
        <span className="p-card__icon" aria-hidden="true"><Icon name={icon} size={20} /></span>
        <span className="p-card__text">
          <span className="p-card__title" id={`p-${id}-title`}>{title}</span>
          <span className="p-card__summary">{summary}</span>
        </span>
        <span className={`p-card__chev${open ? ' p-card__chev--open' : ''}`} aria-hidden="true"><Icon name="chevron" size={18} /></span>
      </button>
      {open && <div className="p-card__body" id={`p-${id}-body`}>{children}</div>}
    </section>
  )
}

// The password is held by the page, not by each form: the dialog fills it in, the form carries it to
// the action, and the dialog closes the moment the action answers.
function useCloseOnSuccess(state: State, onDone: () => void) {
  useEffect(() => { if (state?.ok) onDone() }, [state?.ok, onDone])
}

function AccountForm({ name, email, password, onAsk, onDone }: { name: string; email: string; password: string; onAsk: () => void; onDone: () => void }) {
  const [s, a, pending] = useActionStateSafe(updateProfile)
  const [draft, setDraft] = useState(email)
  useCloseOnSuccess(s, onDone)
  const emailChanged = draft.trim().toLowerCase() !== email.toLowerCase()
  return (<form id="account-form" action={a} className="m-stack auth-form"
    onSubmit={e => { if (emailChanged && !password) { e.preventDefault(); onAsk() } }}>
    <Field id="acc-name" label="الاسم">
      <Input id="acc-name" name="name" type="text" autoComplete="name" defaultValue={name} maxLength={80} required />
    </Field>
    <Field id="acc-email" label="الإيميل">
      <Input id="acc-email" name="email" type="email" autoComplete="email" value={draft} spellCheck={false}
        onChange={e => setDraft(e.target.value)} required />
    </Field>
    <input type="hidden" name="password" value={password} />
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    {s?.ok && <p className="m-note m-note--success" role="status">{s.ok}</p>}
    <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بنحفظ…' : 'احفظ البيانات'}</Button>
    {emailChanged && <p className="m-fine">تغيير الإيميل محتاج تأكيد الباسورد في نافذة صغيرة.</p>}
  </form>)
}

function PasswordForm({ password, onAsk, onDone }: { password: string; onAsk: () => void; onDone: () => void }) {
  const [s, a, pending] = useActionStateSafe(updatePassword)
  useCloseOnSuccess(s, onDone)
  return (<form id="password-form" action={a} className="m-stack auth-form"
    onSubmit={e => { if (!password) { e.preventDefault(); onAsk() } }}>
    <Field id="pw-new" label="الباسورد الجديد" hint="10 حروف على الأقل.">
      <Input id="pw-new" name="password" type="password" autoComplete="new-password" minLength={10} required />
    </Field>
    <Field id="pw-confirm" label="الباسورد الجديد تاني">
      <Input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
    </Field>
    <input type="hidden" name="current" value={password} />
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    {s?.ok && <p className="m-note m-note--success" role="status">{s.ok}</p>}
    <Button type="submit" variant="primary" block disabled={pending}>{pending ? 'بنحفظ…' : 'غيّر الباسورد'}</Button>
  </form>)
}

function VerifyPanel({ verified, email }: { verified: boolean; email: string }) {
  const [s, a, pending] = useActionStateSafe(resendVerification)
  if (verified) return (<>
    <p className="m-lede">العنوان <bdi>{email}</bdi> متأكد.</p>
    <p className="m-fine">مش محتاج حاجة تانية.</p>
  </>)
  return (<form action={a} className="m-stack auth-form">
    <p className="m-lede">العنوان <bdi>{email}</bdi> لسه مش متأكد. التأكيد مش شرط للاستخدام، بس بيخليك تقدر تستعيد الباسورد لو نسيت.</p>
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    {s?.ok && <p className="m-note m-note--success" role="status">{s.ok}</p>}
    <Button type="submit" variant="secondary" block disabled={pending}>{pending ? 'بنبعت…' : 'ابعت لينك تأكيد'}</Button>
  </form>)
}

function DeleteForm({ password, onAsk, onDone }: { password: string; onAsk: () => void; onDone: () => void }) {
  const [s, a, pending] = useActionStateSafe(deleteMyAccount)
  useCloseOnSuccess(s, onDone)
  return (<form id="delete-form" action={a} className="m-stack auth-form"
    onSubmit={e => { if (!password) { e.preventDefault(); onAsk() } }}>
    <p className="m-fine">بيمسح الحساب و كل تقدمك في المجالات و الاختبارات. مفيش رجوع.</p>
    <label className="check"><input type="checkbox" required /> فاهم إن الحساب و تقدمي هيتمسحوا نهائي</label>
    <input type="hidden" name="password" value={password} />
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    <Button type="submit" variant="danger" block disabled={pending}>{pending ? 'بنمسح…' : 'احذف الحساب نهائي'}</Button>
  </form>)
}

// useActionState with the state type every form here shares.
function useActionStateSafe(action: (state: State, fd: FormData) => Promise<State>) {
  return useActionState(action, null as State)
}
