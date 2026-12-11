import './globals.css'
import './ds/tokens.css'
import './ds/ui.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { currentUser } from '@/lib/session'
import { currentTheme } from '@/lib/theme'
import { Alexandria, Inter, JetBrains_Mono } from 'next/font/google'
import { SiteNav, BottomNav } from './ds/SiteNav'
import { ThemeToggle } from './ds/ThemeToggle'
import { Icon } from './ds/icons'
// Three families, one job each: Alexandria for Arabic, Inter for Latin and every digit, JetBrains
// Mono for code. --font-body puts Inter first so a technical term stays Latin while Arabic falls
// through to Alexandria, and the two share a line. See docs/DESIGN.md.
const alex = Alexandria({ subsets: ['arabic', 'latin'], weight: ['400', '600', '700'], variable: '--font-alexandria', display: 'swap' })
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-jetbrains', display: 'swap' })
export const metadata: Metadata = {
  // Every page sets its own title and description; this template puts the site name on all of them.
  title: { default: 'مسار — تعلّم برمجة بمصادر رسمية', template: '%s | مسار' },
  description: 'منصة تعلّم محلية: مسارات و مراحل، دروس بمخرجات متشغّلة فعلاً و مصادر رسمية، و اختبار تصحيحه على السيرفر.',
}
export default async function Root({ children }: { children: React.ReactNode }) {
  const u = await currentUser()
  const theme = await currentTheme()
  const initial = u?.name?.trim().charAt(0) ?? ''
  return (
    <html lang="ar" dir="rtl" data-theme={theme} className={`${alex.variable} ${inter.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">روح للمحتوى</a>
        <header className="m-top">
          <div className="m-top-in">
            <Link className="m-brand" href="/">
              <span className="m-brand-mark" aria-hidden="true"><Icon name="train" size={20} /></span>
              مسار
            </Link>
            <SiteNav signedIn={!!u} />
            <ThemeToggle theme={theme} />
            {u && <Link className="m-avatar" href="/profile" title={u.name} aria-label={`حسابي، ${u.name}`}>{initial}</Link>}
          </div>
        </header>
        {u && <BottomNav />}
        <main id="main">{children}</main>
        <footer className="m-foot">
          <div className="m-foot-in">
            <span className="m-brand" aria-hidden="true">
              <span className="m-brand-mark"><Icon name="train" size={18} /></span>مسار
            </span>
            <p>تعلّم برمجة بمصادر رسمية. كل درس فيه مثال بيشتغل، و كل مصدر متسجّل بتاريخه.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
