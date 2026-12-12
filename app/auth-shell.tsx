import Link from 'next/link'
import { ButtonLink } from './ds'
import type { ReactNode } from 'react'

// The frame the auth screens sit in: the form on the reading side, and beside it the short version of
// what Masar is and a way back to the public page. It uses the same primitives as every other page
// (h1, .m-lede, Field, Button), so an auth screen is not a second design.
export function AuthShell({ title, lede, children, footer }: {
  title: string
  lede: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="m-page auth">
      <div className="auth-card">
        <h1>{title}</h1>
        <p className="m-lede auth-lede">{lede}</p>
        {children}
        <p className="auth-foot">{footer}</p>
      </div>
      <aside className="auth-aside" aria-label="عن مسار">
        <h2>مسار في سطر</h2>
        <p className="m-lede">منصة تعلّم برمجة بالعربي: مجالات مقسّمة محطات، دروس بمصادر رسمية، و اختبار لكل محطة بيتصحح على السيرفر.</p>
        <ul className="auth-list">
          <li><span className="tick" aria-hidden="true">✓</span><span>بتعرف انت فين على الخط و ايه المحطة اللي بعدك.</span></li>
          <li><span className="tick" aria-hidden="true">✓</span><span>كل درس فيه مثال اتشغّل فعلاً، و المصدر الرسمي جنبه بتاريخه.</span></li>
          <li><span className="tick" aria-hidden="true">✓</span><span>مفيش مؤقت: بتختبر لما تكون جاهز، و لازم 90% عشان المحطة اللي بعدها تفتح.</span></li>
        </ul>
        <p className="auth-aside__go"><ButtonLink href="/" variant="secondary">شوف المنصة الأول</ButtonLink></p>
      </aside>
    </div>
  )
}
