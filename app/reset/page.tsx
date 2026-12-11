import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'باسورد جديد', description: 'اختار باسورد جديد لحسابك في مسار. اللينك اللي جالك في الإيميل بيشتغل مرة واحدة و لمدة ساعة.' }
import Link from 'next/link'
import { db } from '@/lib/db'
import { peekToken } from '@/lib/account'
import ResetForm from './reset-form'
export const dynamic = 'force-dynamic'

// Opening the link does not spend it: the page only looks. The token is used when the form is
// submitted, which is also what keeps a mail scanner's preview from burning the link.
export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams
  const raw = typeof token === 'string' ? token : ''
  const { state } = raw ? await peekToken(db, raw, 'reset-password') : { state: 'wrong-purpose' as const }
  const reason = !raw ? 'اللينك ناقص.'
    : state === 'unknown' || state === 'wrong-purpose' ? 'اللينك مش صالح. يمكن اللينك اتقطع و هو بيتنقل.'
    : state === 'used' ? 'اللينك ده اتستخدم قبل كده و مش بيشتغل تاني.'
      : state === 'expired' ? 'اللينك انتهت صلاحيته. اللينك صالح ساعة واحدة بس.'
        : ''
  return (<>
    <div className="page-head"><div><h1>باسورد جديد</h1>
      <p className="lede">اختار باسورد جديد لحسابك. لما تحفظ، كل جلسة قديمة بتقفل.</p></div></div>
    <div className="panel">
      {reason
        ? (<><p className="err" role="alert">{reason}</p>
          <p className="fineprint">اطلب لينك جديد من صفحة نسيت الباسورد.</p>
          <p><Link className="btn" href="/forgot">اطلب لينك جديد</Link></p></>)
        : <ResetForm token={raw} />}
    </div></>)
}
