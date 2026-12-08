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
  return (<><h1>المجالات ({tracks.length})</h1><p className="muted">مدد المنهج تقديرات من الملف الأصلي، مش مؤكدة.</p>
    <div className="grid2">{tracks.map(t => (<section key={t.id} className="trk"><h2><Link href={`/tracks/${t.slug}`}>{t.title}</Link></h2>
      <p className="muted num">{t.phases.length} محطة. المدة: {t.duration}</p>
      <p>{mixed(t.goal)}</p>
      <p>{t.phases.some(p => p.topics !== '[]')
        ? <span className="badge">فيه مواضيع و مشاريع</span>
        : <span className="badge warn">عناوين بس، مفيش مواضيع لسه</span>}</p>
      {mine.has(t.id) ? <Link href={`/tracks/${t.slug}`}>مشترك. كمّل</Link> : <form action={enroll}><input type="hidden" name="slug" value={t.slug} /><button className="btn quiet">ابدأ المجال ده</button></form>}</section>))}</div></>)
}
