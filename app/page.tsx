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
  if (!enr.length) return (<><h1>أهلاً يا {u.name}. ابدأ بمجال</h1><p className="muted">اختار مجال و هتلاقي مراحله على خط واحد. المحطة اللي بعدها بتتفتح لما تعدي اللي قبلها.</p><p><Link className="btn" href="/tracks">شوف المجالات</Link></p></>)
  const items = await Promise.all(enr.map(async e => ({ e, st: await trackState(db, u.id, e.trackId) })))
  return (<><h1>طريقي</h1><div className="home-list">{items.map(({ e, st }) => { const cur = e.track.phases.find(p => p.order === st.current)!; return (
    <section key={e.id} className="trk" aria-labelledby={`t-${e.track.slug}`}>
      <div className="trk-top"><h2 id={`t-${e.track.slug}`}>{e.track.title}</h2>
        <div className="ring-wrap"><ProgressRing percent={st.percent} size={64} /><span className="pct">{st.percent}%</span></div>
      </div>
      <p className="of num">اجتزت {st.passedOrders.length} من {e.track.phases.length} محطة</p>
      <div className="cur-box"><b>المحطة {cur.order}:</b> {cur.title}<br /><Link className="btn" href={`/tracks/${e.track.slug}/${cur.order}`}>كمّل</Link>{' '}<Link href={`/tracks/${e.track.slug}`}>شوف الخط كله</Link></div>
    </section>) })}</div></>)
}
