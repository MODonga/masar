import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'طريقي في مسار التعلّم', description: 'لوحة متابعتك: المسار اللي مشترك فيه، المحطة الحالية، و نسبة إتمام كل مرحلة.' }
import Link from 'next/link'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import ProgressRing from './progress-ring'
export const dynamic = 'force-dynamic'
export default async function Home() {
  const u = await requireUser()
  const enr = await db.enrollment.findMany({ where: { userId: u.id }, include: { track: { include: { phases: { orderBy: { order: 'asc' } } } } } })
  if (!enr.length) return (<>
    <div className="hero"><h1>أهلاً يا {u.name}. ابدأ بمجال</h1>
      <p className="lede">اختار مجال و هتلاقي مراحله على خط واحد. المحطة اللي بعدها بتتفتح لما تعدي اللي قبلها.</p></div>
    <div className="panel"><p className="muted">لسه مفيش مجال مشترك فيه. 11 مجال، كل واحد مراحله و اختباره.</p>
      <p><Link className="btn" href="/tracks">شوف المجالات</Link></p></div></>)
  const items = await Promise.all(enr.map(async e => ({ e, st: await trackState(db, u.id, e.trackId) })))
  return (<>
    <div className="page-head"><h1>طريقي</h1><p className="lede">المحطة الجاية و نسبة إتمام كل مجال مشترك فيه.</p></div>
    <div className="home-list">{items.map(({ e, st }) => { const cur = e.track.phases.find(p => p.order === st.current)!; return (
    <section key={e.id} className="trk" aria-labelledby={`t-${e.track.slug}`}>
      <div className="trk-top"><h2 id={`t-${e.track.slug}`}>{e.track.title}</h2>
        <div className="ring-wrap"><ProgressRing percent={st.percent} size={64} /><span className="pct">{st.percent}%</span></div>
      </div>
      <p className="of num">اجتزت {st.passedOrders.length} من {e.track.phases.length} محطة</p>
      <div className="cur-box"><b>المحطة {cur.order}:</b> {cur.title}<br /><Link className="btn" href={`/tracks/${e.track.slug}/${cur.order}`}>كمّل</Link>{' '}<Link href={`/tracks/${e.track.slug}`}>شوف الخط كله</Link></div>
    </section>) })}</div></>)
}
