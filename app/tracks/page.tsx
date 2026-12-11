import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'المجالات المتاحة', description: '11 مجال تعلّم، كل مجال مراحل بمواضيعها و مصادرها الرسمية، و اختبار لكل محطة.' }
import Link from 'next/link'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { mixed } from '@/lib/bidi'
export const dynamic = 'force-dynamic'
export default async function Tracks() {
  const u = await requireUser()
  const tracks = await db.track.findMany({ where: { phases: { some: {} } }, orderBy: { order: 'asc' }, include: { phases: { select: { topics: true } } } })
  const mine = new Set((await db.enrollment.findMany({ where: { userId: u.id } })).map(e => e.trackId))
  // FieldCard, one per track: the field's own Latin name is the label, the Arabic goal is the card's
  // line, two facts sit as pills, and the whole card is one link. Eleven identical buttons were eleven
  // copies of the same action; the card carries it once, and the track page carries the enrol button.
  return (<>
    <div className="page-head"><h1>المجالات ({tracks.length})</h1>
      <p className="lede">اختار المجال اللي عايزه، و شوف محطاته قبل ما تسجّل فيه. مدد المنهج تقديرات من الملف الأصلي، مش مؤكدة.</p></div>
    <div className="field-grid">{tracks.map(t => { const hasTopics = t.phases.some(p => p.topics !== '[]'); const joined = mine.has(t.id)
      return (<Link key={t.id} className="fieldcard" href={`/tracks/${t.slug}`}>
        <p className="fieldcard-name"><bdi>{t.title}</bdi></p>
        <p className="fieldcard-goal">{mixed(t.goal)}</p>
        <p className="meta">
          <span className="pill num">{t.phases.length} محطة</span>
          <span className="pill pill--quiet num">المدة: {t.duration}</span>
          {joined && <span className="pill pill--accent">مشترك</span>}
          {!hasTopics && <span className="pill pill--quiet">عناوين بس</span>}
        </p>
        <div className="foot"><span className="cardlink">شوف المحطات <span className="ui-chevron" aria-hidden="true" /></span></div>
      </Link>) })}</div>
  </>)
}
