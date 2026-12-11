import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { currentUser } from '@/lib/session'
import { firstName } from '@/lib/name'
import { logout } from './actions'
import { Alexandria, Inter } from 'next/font/google'
// Arabic is Alexandria, Latin and every digit is Inter, and the two share a line: --font-body puts
// Inter first so a technical term stays in the Latin face while Arabic falls through to Alexandria.
// Alexandria went through the render harness at 56, 27 and 16px before it was committed here: its
// Arabic joins, its digits and parentheses hold. Amiri, Reem Kufi and Aref Ruqaa are absent because
// they draw Arabic unjoined in this Chromium. See docs/DESIGN.md.
const alex = Alexandria({ subsets: ['arabic', 'latin'], weight: ['400', '600', '700'], variable: '--font-alexandria', display: 'swap' })
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter', display: 'swap' })
export const metadata: Metadata = {
  // Every page sets its own title and description; this template puts the site name on all of them.
  title: { default: 'مسار — تعلّم برمجة بمصادر رسمية', template: '%s | مسار' },
  description: 'منصة تعلّم محلية: مسارات و مراحل، دروس بمخرجات متشغّلة فعلاً و مصادر رسمية، و اختبار تصحيحه على السيرفر.',
}
export default async function Root({ children }: { children: React.ReactNode }) {
  const u = await currentUser()
  return (<html lang="ar" dir="rtl" className={`${alex.variable} ${inter.variable}`}><body>
    <a className="skip" href="#main">روح للمحتوى</a>
    <header className="top"><Link className="logo" href="/">مسار</Link>
      <nav aria-label="القائمة الرئيسية">{u ? (<><Link href="/">طريقي</Link><Link href="/tracks">المجالات</Link><Link href="/resources">مصادر من الفيديوهات</Link><Link href="/profile">بروفايلي</Link>
        <form action={logout}><button type="submit">خروج <span className="who">({firstName(u.name)})</span></button></form></>) : (<><Link href="/login">دخول</Link><Link href="/register">حساب جديد</Link></>)}</nav></header>
    <main id="main">{children}</main>
    <footer className="foot"><div className="foot-in">
      <span className="foot-name">مسار</span>
      <p>تعلّم برمجة بمصادر رسمية. كل درس فيه مثال بيشتغل، و كل مصدر متسجّل بتاريخه.</p>
    </div></footer></body></html>)
}
