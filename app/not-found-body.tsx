import Link from 'next/link'
export default function NotFoundBody() {
  return (<>
    <h1>الصفحة مش موجودة</h1>
    <p className="muted">اللينك ده مش بيوصل لحاجة عندنا. ارجع من هنا.</p>
    <p><Link className="btn" href="/">طريقي</Link> <Link className="btn quiet" href="/tracks">المجالات</Link></p>
  </>)
}
