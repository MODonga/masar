import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'بروفايلي', description: 'بيانات حسابك في مسار: الاسم، الإيميل، تأكيد الإيميل، تغيير الباسورد، و حذف الحساب.' }
import Link from 'next/link'
import { requireUser } from '@/lib/session'
import { ProfilePanels } from './profile-panels'
export const dynamic = 'force-dynamic'

export default async function Profile({ searchParams }: { searchParams: Promise<{ verified?: string }> }) {
  const u = await requireUser()
  const { verified } = await searchParams
  const since = new Intl.DateTimeFormat('ar-EG', { year: 'numeric', month: 'long' }).format(u.createdAt)
  return (
    <div className="p-wrap">
      <div className="page-head">
        <h1>بروفايلي</h1>
        <p className="m-lede">كل وحدة في كارت لوحده: افتح اللي انت عايزه بس، و الباسورد بيتطلب في نافذة صغيرة وقت أي إجراء حساس.</p>
        <p className="meta-pills">
          {u.emailVerifiedAt
            ? <span className="pill pill--done">الإيميل متأكد</span>
            : <span className="pill pill--quiet">الإيميل مش متأكد</span>}
          <span className="pill pill--quiet">عضو من {since}</span>
        </p>
      </div>
      {verified === '1' && <p className="m-note m-note--success" role="status">الإيميل اتأكد. شكراً.</p>}
      <ProfilePanels name={u.name} email={u.email} verified={!!u.emailVerifiedAt} />
      <p className="m-fine profile-back"><Link href="/">رجوع لطريقي</Link></p>
    </div>
  )
}
