import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'تأكيد الإيميل', description: 'أكد إن الإيميل اللي سجّلت بيه في مسار بتاعك فعلاً.' }
import Link from 'next/link'
import { ConfirmForm } from '../reset/form'
import { AuthShell } from '../auth-shell'

export default async function Verify({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams
  return (
    <AuthShell
      title="تأكيد الإيميل"
      lede="دوس على الزرار و إيميلك يبقى متأكد. الحساب شغال قبل كده و بعده، دي مجرد شارة."
      footer={<><Link href="/profile">بروفايلي</Link> · <Link href="/">الرئيسية</Link></>}
    >
      {token
        ? <ConfirmForm token={token} />
        : <p className="err" role="alert">اللينك ناقص توكن. اطلب لينك جديد من <Link href="/profile">البروفايل</Link>.</p>}
    </AuthShell>
  )
}
