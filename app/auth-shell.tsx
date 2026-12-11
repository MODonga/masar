import Link from 'next/link'
import type { ReactNode } from 'react'

// The frame both auth screens sit in: the form on the reading side, and beside it the short version of
// what Masar is and a way back to the public page. A visitor who landed on /login by mistake should be
// able to leave without signing up.
export function AuthShell({ title, lede, children, footer }: {
  title: string
  lede: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="auth">
      <div className="auth-card">
        <p className="eyebrow">مسار</p>
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
        {children}
        <p className="auth-foot">{footer}</p>
      </div>
      <aside className="auth-aside" aria-label="عن مسار">
        <h2>مسار في سطر</h2>
        <p>منصة تعلّم برمجة بالعربي: مجالات مقسّمة محطات، دروس بمصادر رسمية، و اختبار لكل محطة بيتصحح على السيرفر.</p>
        <ul className="auth-list">
          <li><span className="tick" aria-hidden="true">✓</span><span>بتعرف انت فين على الخط و ايه المحطة اللي بعدك.</span></li>
          <li><span className="tick" aria-hidden="true">✓</span><span>كل درس فيه مثال اتشغّل فعلاً، و المصدر الرسمي جنبه بتاريخه.</span></li>
          <li><span className="tick" aria-hidden="true">✓</span><span>مفيش مؤقت: بتختبر لما تكون جاهز، و لازم 90% عشان المحطة اللي بعدها تفتح.</span></li>
        </ul>
        <p><Link href="/">شوف المنصة الأول</Link></p>
      </aside>
    </div>
  )
}
