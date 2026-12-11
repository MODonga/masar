import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'تأكيد الإيميل', description: 'تأكيد عنوان الإيميل لحسابك في مسار.' }
import Link from 'next/link'
import { db } from '@/lib/db'
import { peekToken } from '@/lib/account'
import { currentUser } from '@/lib/session'
import { AuthShell } from '../auth-shell'
import VerifyForm from './verify-form'
export const dynamic = 'force-dynamic'

// The link only opens this page. The button is what spends the token, so a mail client that fetches
// every URL in a message cannot confirm an address on the learner's behalf.
export default async function Verify({ searchParams }: { searchParams: Promise<{ token?: string; done?: string }> }) {
  const { token, done } = await searchParams
  const raw = typeof token === 'string' ? token : ''
  const { state } = raw ? await peekToken(db, raw, 'verify-email') : { state: 'wrong-purpose' as const }
  const u = await currentUser()
  const reason = !raw ? 'اللينك ناقص.'
    : state === 'unknown' || state === 'wrong-purpose' ? 'اللينك مش صالح. يمكن اللينك اتقطع و هو بيتنقل.'
    : state === 'used' ? 'اللينك ده اتستخدم قبل كده. لو الإيميل اتأكد، مفيش حاجة تتعمل.'
      : state === 'expired' ? 'اللينك انتهت صلاحيته. اللينك صالح 24 ساعة.'
        : ''
  return (
    <AuthShell
      title="تأكيد الإيميل"
      lede="خطوة واحدة بتأكد إن الإيميل ده بتاعك. الحساب شغال سواء أكدته أو لسه."
      footer={<>{u ? <Link href="/profile">بروفايلي</Link> : <Link href="/login">دخول</Link>} · <Link href="/">الرئيسية</Link></>}
    >
      {done === '1'
        ? (<>
          <p className="m-note m-note--success" role="status">الإيميل اتأكد. الحساب بقى عليه علامة إن الإيميل ده بتاعك فعلاً.</p>
          <p className="m-fine">لو انت داخل على الجهاز ده، البروفايل هيفتح على طول. لو لأ، ادخل بحسابك.</p>
          <p><Link className="m-btn m-btn--primary" href="/profile">بروفايلي</Link></p>
        </>)
        : reason
          ? (<>
            <p className="m-err" role="alert">{reason}</p>
            <p className="m-fine">{u ? 'تقدر تبعت لينك جديد من صفحة البروفايل.' : 'ادخل بحسابك و ابعت لينك جديد من صفحة البروفايل.'}</p>
            <p>{u ? <Link className="m-btn m-btn--primary" href="/profile">بروفايلي</Link> : <Link className="m-btn m-btn--primary" href="/login">دخول</Link>}</p>
          </>)
          : <VerifyForm token={raw} />}
    </AuthShell>
  )
}
