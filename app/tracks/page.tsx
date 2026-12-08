import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'المجالات المتاحة', description: '11 مجال تعلّم، كل مجال مراحل بمواضيعها و مصادرها الرسمية، و اختبار لكل محطة.' }
import Link from 'next/link'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { mixed } from '@/lib/bidi'
import { enroll } from '../actions'
export const dynamic = 'force-dynamic'
export default async function Tracks() {
  const u = await requireUser()
  const tracks = await db.track.findMany({ where: { phases: { some: {} } }, orderBy: { order: 'asc' }, include: { phases: { select: { topics: true } } } })
  const mine = new Set((await db.enrollment.findMany({ where: { userId: u.id } })).map(e => e.trackId))
  // FieldCard, one per track: the title, two facts as pills, the goal in one line, the state word and
  // the one action that applies. A card shows no progress until the track is joined, because a learner
  // who has not started has no progress to show.
  return (<>
    <div className="page-head"><h1>المجالات ({tracks.length})</h1>
      <p className="lede">مدد المنهج تقديرات من الملف الأصلي، مش مؤكدة.</p></div>
    <div className="field-grid">{tracks.map(t => { const hasTopics = t.phases.some(p => p.topics !== '[]'); const joined = mine.has(t.id)
      return (<article key={t.id} className="fieldcard">
        <h2><Link href={`/tracks/${t.slug}`}>{t.title}</Link></h2>
        <p className="meta"><span className="pill">{t.phases.length} محطة</span><span className="pill pill--quiet">المدة: {t.duration}</span></p>
        <p className="goal">{mixed(t.goal)}</p>
        <p className="meta">{hasTopics ? <span className="pill pill--accent">فيه مواضيع و مشاريع</span> : <span className="pill pill--quiet">عناوين بس، مفيش مواضيع لسه</span>}</p>
        <div className="foot">{joined
          ? <Link className="btn quiet" href={`/tracks/${t.slug}`}>مشترك. كمّل</Link>
          : <form action={enroll}><input type="hidden" name="slug" value={t.slug} /><button className="btn quiet">ابدأ المجال ده</button></form>}</div>
      </article>) })}</div>
  </>)
}
