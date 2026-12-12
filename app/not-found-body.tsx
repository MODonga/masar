import { ButtonLink } from '@/app/ds'

// The page a visitor lands on when a link is dead or old. It says the one useful thing (nothing is
// here) and gives two ways back, in the same shape as the rest of the product.
export default function NotFoundBody() {
  return (<div className="m-page m-stack">
    <div>
      <p className="m-eyebrow">خطأ 404</p>
      <h1 className="m-page-title">الصفحة مش موجودة</h1>
      <p className="m-lede">اللينك ده مش بيوصل لحاجة عندنا. يمكن المحطة اللي كنت بتبحث عنها اتغيّر رقمها، أو اللينك قديم.</p>
    </div>
    <div className="m-row">
      <ButtonLink href="/" variant="primary">رجّعني للوحة</ButtonLink>
      <ButtonLink href="/tracks" variant="ghost">شوف المجالات</ButtonLink>
    </div>
    <p className="m-fine">لو اللينك جالك من المنصة نفسها، قولنا عليه و احنا بنصلحه.</p>
  </div>)
}
