import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { currentUser } from '@/lib/session'
import { logout } from './actions'
import { IBM_Plex_Sans_Arabic, Amiri, JetBrains_Mono } from 'next/font/google'
// UI in IBM Plex Sans Arabic, display in Amiri, labels and code in JetBrains Mono - the three roles
// the design system names for an Arabic-first product.
const plex = IBM_Plex_Sans_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '500', '600'], variable: '--font-plex', display: 'swap' })
const amiri = Amiri({ subsets: ['arabic', 'latin'], weight: ['400', '700'], variable: '--font-amiri', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'], variable: '--font-mono-jb', display: 'swap' })
export const metadata: Metadata = { title: 'مسار', description: 'طريقك من أول سطر كود لأول شغل' }
export default async function Root({ children }: { children: React.ReactNode }) {
  const u = await currentUser()
  return (<html lang="ar" dir="rtl" className={`${plex.variable} ${amiri.variable} ${mono.variable}`}><body>
    <a className="skip" href="#main">روح للمحتوى</a>
    <header className="top"><Link className="logo" href="/">مسار</Link>
      <nav aria-label="القائمة الرئيسية">{u ? (<><Link href="/">طريقي</Link><Link href="/tracks">المجالات</Link><Link href="/resources">مصادر من الفيديوهات</Link>
        <form action={logout}><button type="submit">خروج <span className="who">({u.name})</span></button></form></>) : (<><Link href="/login">دخول</Link><Link href="/register">حساب جديد</Link></>)}</nav></header>
    <main id="main">{children}</main></body></html>)
}
