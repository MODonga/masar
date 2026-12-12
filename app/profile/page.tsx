import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'بروفايلي', description: 'بيانات حسابك في مسار: الاسم، الإيميل، تأكيد الإيميل، تغيير الباسورد، و حذف الحساب.' }
import { ButtonLink } from '@/app/ds'
import { requireUser } from '@/lib/session'
import { ProfilePanels } from './profile-panels'
export const dynamic = 'force-dynamic'

export default async function Profile({ searchParams }: { searchParams: Promise<{ verified?: string }> }) {
  const u = await requireUser()
  const { verified } = await searchParams
  const since = new Intl.DateTimeFormat('ar-EG', { year: 'numeric', month: 'long' }).format(u.createdAt)
  return (
    <div className="m-page m-stack p-wrap">
      <div>
        <p className="m-eyebrow">الحساب</p>
        <h1 className="m-page-title">بروفايلي</h1>
        <p className="m-lede">كل وحدة في صف لوحدها: افتح اللي انت عايزه بس، و الباسورد بيتطلب في نافذة صغيرة وقت أي إجراء حساس.</p>
        {/* The two facts are one line of text, not a badge each. */}
        <p className="m-counts">الإيميل {u.emailVerifiedAt ? 'متأكد' : 'لسه مش متأكد'} · عضو من {since}</p>
      </div>
      {verified === '1' && <p className="m-note m-note--success" role="status">الإيميل اتأكد. شكراً.</p>}
      <ProfilePanels name={u.name} email={u.email} verified={!!u.emailVerifiedAt} />
      <div className="m-row"><ButtonLink href="/" variant="secondary">ارجع لطريقي</ButtonLink></div>
    </div>
  )
}
