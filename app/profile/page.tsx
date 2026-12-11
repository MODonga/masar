import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'بروفايلي', description: 'بيانات حسابك في مسار: الاسم، الإيميل، تأكيد الإيميل، تغيير الباسورد، و حذف الحساب.' }
import Link from 'next/link'
import { requireUser } from '@/lib/session'
import { AccountForm, PasswordForm, ResendVerification, DeleteAccount } from './profile-forms'
export const dynamic = 'force-dynamic'

export default async function Profile({ searchParams }: { searchParams: Promise<{ verified?: string }> }) {
  const u = await requireUser()
  const { verified } = await searchParams
  const since = new Intl.DateTimeFormat('ar-EG', { year: 'numeric', month: 'long' }).format(u.createdAt)
  return (<>
    <div className="page-head">
      <div><h1>بروفايلي</h1>
        <p className="lede">بيانات حسابك، و حالة تأكيد الإيميل، و الباسورد. الحساب شغال بالكامل سواء الإيميل متأكد أو لسه.</p></div>
      <p className="meta-pills">
        {u.emailVerifiedAt
          ? <span className="pill pill--done">الإيميل متأكد</span>
          : <span className="pill pill--quiet">الإيميل مش متأكد</span>}
        <span className="pill pill--quiet">عضو من {since}</span>
      </p>
    </div>
    {verified === '1' && <p className="ok" role="status">الإيميل اتأكد. شكراً.</p>}
    <div className="grid2">
      <section className="panel" aria-labelledby="acc">
        <h2 id="acc">بيانات الحساب</h2>
        <AccountForm name={u.name} email={u.email} />
      </section>
      <section className="panel" aria-labelledby="mail">
        <h2 id="mail">تأكيد الإيميل</h2>
        {u.emailVerifiedAt
          ? <p className="fineprint">العنوان <bdi>{u.email}</bdi> متأكد. مش محتاج حاجة تانية.</p>
          : (<>
            <p className="fineprint">العنوان <bdi>{u.email}</bdi> لسه مش متأكد. التأكيد مش شرط للاستخدام، بس بيخليك تقدر تستعيد الباسورد لو نسيت.</p>
            <ResendVerification />
          </>)}
      </section>
      <section className="panel" aria-labelledby="pw">
        <h2 id="pw">الباسورد</h2>
        <PasswordForm />
      </section>
      <section className="panel" aria-labelledby="del">
        <h2 id="del">حذف الحساب</h2>
        <p className="fineprint">بيمسح الحساب و كل تقدمك في المجالات و الاختبارات. مفيش رجوع.</p>
        <DeleteAccount />
      </section>
    </div>
    <p className="fineprint"><Link href="/">رجوع لطريقي</Link></p>
  </>)
}
