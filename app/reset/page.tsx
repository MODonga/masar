import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'باسورد جديد', description: 'اختار باسورد جديد لحسابك في مسار.' }
import Link from 'next/link'
import { ResetForm } from './form'
import { AuthShell } from '../auth-shell'

export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams
  return (
    <AuthShell
      title="باسورد جديد"
      lede="اختار باسورد جديد. أي جلسة قديمة بتتقفل أول ما الباسورد يتغيّر."
      footer={<>محتاج لينك جديد؟ <Link href="/forgot">اطلب واحد</Link></>}
    >
      {token
        ? <ResetForm token={token} />
        : <p className="err" role="alert">اللينك ناقص توكن. اطلب لينك جديد من صفحة <Link href="/forgot">نسيت الباسورد</Link>.</p>}
    </AuthShell>
  )
}
