import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { currentUser } from '@/lib/session'
import { logout } from './actions'
import { Noto_Naskh_Arabic, IBM_Plex_Sans_Arabic } from 'next/font/google'
// Noto Naskh Arabic for display (a Naskh with real contrast at large sizes), IBM Plex Sans
// Arabic for everything a reader has to scan. Both ship Arabic and Latin, so a Latin
// technical term sits in the same line without a second family.
// Amiri was the first choice and is not used: its Arabic renders with the joining broken in
// Chromium, at every weight, from both Google's build and the official 1.003 release, while
// five other Arabic families shape correctly in the same browser. See docs/DESIGN.md.
const naskh = Noto_Naskh_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '700'], variable: '--font-naskh-display', display: 'swap' })
const plex = IBM_Plex_Sans_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-plex-arabic', display: 'swap' })
export const metadata: Metadata = {
  // Every page sets its own title and description; this template puts the site name on all of them.
  title: { default: 'مسار — تعلّم برمجة بمصادر رسمية', template: '%s | مسار' },
  description: 'منصة تعلّم محلية: مسارات و مراحل، دروس بمخرجات متشغّلة فعلاً و مصادر رسمية، و اختبار تصحيحه على السيرفر.',
}
export default async function Root({ children }: { children: React.ReactNode }) {
  const u = await currentUser()
  return (<html lang="ar" dir="rtl" className={`${naskh.variable} ${plex.variable}`}><body>
    <a className="skip" href="#main">روح للمحتوى</a>
    <header className="top"><Link className="logo" href="/">مسار</Link>
      <nav aria-label="القائمة الرئيسية">{u ? (<><Link href="/">طريقي</Link><Link href="/tracks">المجالات</Link><Link href="/resources">مصادر من الفيديوهات</Link>
        <form action={logout}><button type="submit">خروج <span className="who">({u.name})</span></button></form></>) : (<><Link href="/login">دخول</Link><Link href="/register">حساب جديد</Link></>)}</nav></header>
    <main id="main">{children}</main>
    <footer className="foot"><div className="foot-in">
      <span className="foot-name">مسار</span>
      <p>تعلّم برمجة بمصادر رسمية. كل درس فيه مثال بيشتغل، و كل مصدر متسجّل بتاريخه.</p>
    </div></footer></body></html>)
}
