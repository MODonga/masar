import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { currentUser } from '@/lib/session'
import { logout } from './actions'
import { Cairo, Noto_Naskh_Arabic } from 'next/font/google'
// Cairo for headings and labels, Noto Naskh Arabic for long-form text.
const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['700', '800'], variable: '--font-cairo', display: 'swap' })
const naskh = Noto_Naskh_Arabic({ subsets: ['arabic'], weight: ['400', '600'], variable: '--font-naskh', display: 'swap' })
export const metadata: Metadata = {
  // Every page sets its own title and description; this template puts the site name on all of them.
  title: { default: 'مسار — تعلّم برمجة بمصادر رسمية', template: '%s | مسار' },
  description: 'منصة تعلّم محلية: مسارات و مراحل، دروس بمخرجات متشغّلة فعلاً و مصادر رسمية، و اختبار تصحيحه على السيرفر.',
}
export default async function Root({ children }: { children: React.ReactNode }) {
  const u = await currentUser()
  return (<html lang="ar" dir="rtl" className={`${cairo.variable} ${naskh.variable}`}><body>
    <a className="skip" href="#main">روح للمحتوى</a>
    <header className="top"><Link className="logo" href="/">مسار</Link>
      <nav aria-label="القائمة الرئيسية">{u ? (<><Link href="/">طريقي</Link><Link href="/tracks">المجالات</Link><Link href="/resources">مصادر من الفيديوهات</Link>
        <form action={logout}><button type="submit">خروج <span className="who">({u.name})</span></button></form></>) : (<><Link href="/login">دخول</Link><Link href="/register">حساب جديد</Link></>)}</nav></header>
    <main id="main">{children}</main></body></html>)
}
