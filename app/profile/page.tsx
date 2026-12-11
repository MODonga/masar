import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'بروفايلي', description: 'بيانات حسابك في مسار: الاسم، الإيميل، الباسورد، وحذف الحساب.' }
import Link from 'next/link'
import { requireUser } from '@/lib/session'
import { mailConfigured } from '@/lib/mailer'
import { DeleteForm, NameForm, PasswordForm, ResendVerify } from './forms'
export const dynamic = 'force-dynamic'

export default async function Profile() {
  const u = await requireUser()
  const verified = !!u.emailVerifiedAt
  return (<>
    <div className="page-head">
      <h1>بروفايلي</h1>
      <p className="lede">بياناتك، الباسورد، و التحكم في الحساب. أي تغيير هنا بيسري على كل الأجهزة.</p>
    </div>
    <div className="profile-grid">
      <section className="profile-card" aria-labelledby="p-you">
        <h2 id="p-you">بياناتك</h2>
        <NameForm name={u.name} />
        <div className="profile-row">
          <div>
            <p className="ui-label">الإيميل</p>
            <p className="profile-email"><bdi>{u.email}</bdi></p>
          </div>
          {verified ? <span className="pill pill--done">متأكد</span> : <span className="pill pill--quiet">مش متأكد</span>}
        </div>
        <ResendVerify verified={verified} />
        {!verified && !mailConfigured() && (
          <p className="fineprint">إرسال الإيميلات مش متظبط على السيرفر ده لسه، فاللينك بيتسجل بس مش بيتبعت. الحساب شغال عادي.</p>
        )}
      </section>

      <section className="profile-card" aria-labelledby="p-pass">
        <h2 id="p-pass">الباسورد</h2>
        <PasswordForm />
        <p className="fineprint">نسيت الباسورد الحالي؟ <Link href="/forgot">اطلب لينك تغيير على إيميلك</Link>.</p>
      </section>

      <section className="profile-card profile-card--quiet" aria-labelledby="p-del">
        <h2 id="p-del">حذف الحساب</h2>
        <p className="muted">حذف الحساب بيشيل تقدمك و محاولاتك نهائي.</p>
        <DeleteForm />
      </section>
    </div>
  </>)
}
