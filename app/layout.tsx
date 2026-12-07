import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { currentUser } from '@/lib/session'
import { logout } from './actions'
import { Noto_Kufi_Arabic } from 'next/font/google'
const kufi = Noto_Kufi_Arabic({ subsets: ['arabic', 'latin'], variable: '--font', display: 'swap' })
export const metadata: Metadata = { title: 'مسار', description: 'طريقك من أول سطر كود لأول شغل' }
export default async function Root({ children }: { children: React.ReactNode }) {
  const u = await currentUser()
  return (<html lang="ar" dir="rtl" className={kufi.variable}><body>
    <a className="skip" href="#main">روح للمحتوى</a>
    <header className="top"><Link className="logo" href="/">مسار</Link>
      <nav aria-label="القائمة الرئيسية">{u ? (<><Link href="/">طريقي</Link><Link href="/tracks">المجالات</Link><Link href="/resources">مصادر من الفيديوهات</Link>
        <form action={logout}><button type="submit">خروج ({u.name})</button></form></>) : (<><Link href="/login">دخول</Link><Link href="/register">حساب جديد</Link></>)}</nav></header>
    <main id="main">{children}</main></body></html>)
}
