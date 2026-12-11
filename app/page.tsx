import type { Metadata } from 'next'
import Link from 'next/link'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { firstName } from '@/lib/name'
import ProgressRing from './progress-ring'
import Welcome from './welcome'
export const dynamic = 'force-dynamic'

// Two pages share the root route: the public one for a visitor with no session, and the learner's own
// dashboard for everyone else. The app itself stays behind the login; only this page answers without
// a session, so nobody is asked to create an account before seeing what the platform is.
export async function generateMetadata(): Promise<Metadata> {
  const u = await currentUser()
  if (!u) return { title: 'مسار — تعلّم برمجة بمصادر رسمية', description: 'منصة تعلّم برمجة بالعربي: 11 مجال، كل مجال محطات، دروس بمصادر رسمية و مخرجات متشغّلة، و اختبار لكل محطة. شوف المنصة قبل ما تعمل حساب.' }
  return { title: 'طريقي في مسار التعلّم', description: 'لوحة متابعتك: المسار اللي مشترك فيه، المحطة الحالية، و نسبة إتمام كل مرحلة.' }
}

export default async function Home() {
  const u = await currentUser()
  if (!u) return <Welcome />
  const enr = await db.enrollment.findMany({ where: { userId: u.id }, include: { track: { include: { phases: { orderBy: { order: 'asc' } } } } } })
  const hello = firstName(u.name)
  if (!enr.length) {
    const tracks = await db.track.findMany({ where: { phases: { some: {} } }, orderBy: { order: 'asc' }, include: { phases: { select: { order: true } } } })
    return (<div className="home-start">
      <div className="hero">
        <p className="eyebrow">طريقي</p>
        <h1>أهلاً يا {hello}</h1>
        <p className="lede">لسه مفيش مجال مشترك فيه. اختار مجال من الـ{tracks.length}، و هتلاقي محطاته على خط واحد. المحطة اللي بعدها بتتفتح لما تعدي اللي قبلها.</p>
      </div>
      <ol className="start-steps">
        <li className="start-step"><b>1. اختار مجال</b><p>من الـ{tracks.length} مجال اللي تحت. تقدر تختار أكتر من مجال، كل واحد بيتابع لوحده.</p></li>
        <li className="start-step"><b>2. اقرا و علّم على اللي خلصته</b><p>كل موضوع جنبه مصدره الرسمي و درسه، و بتعلّم على اللي خلصته.</p></li>
        <li className="start-step"><b>3. اختبر المحطة</b><p>20 سؤال بيتصححوا على السيرفر، و لازم 90% عشان المحطة اللي بعدها تفتح.</p></li>
      </ol>
      <section className="start-tracks" aria-labelledby="pick">
        <div className="page-head"><h2 id="pick">اختار مجال تبدأ بيه</h2><p className="muted num">{tracks.length} مجال، {tracks.reduce((n, t) => n + t.phases.length, 0)} محطة</p></div>
        {/* One action per row, and the row is it: eleven copies of the same button is what the
            field grid was told off for, and the same rule applies here. The enrol button itself
            lives on the track page, next to the stations it opens. */}
        <ul className="track-pick">{tracks.map(t => (<li key={t.id}>
          <Link className="pick" href={`/tracks/${t.slug}`}>
            <span className="t"><b>{t.title}</b><span className="num">{t.phases.length} محطة · المدة {t.duration}</span></span>
            <span className="cardlink">شوف المحطات <span className="ui-chevron" aria-hidden="true" /></span>
          </Link>
        </li>))}</ul>
        <p className="muted">التفاصيل الكاملة لكل مجال (الهدف، الأدوات، المشاريع) في <Link href="/tracks">صفحة المجالات</Link>.</p>
      </section>
    </div>)
  }
  const items = await Promise.all(enr.map(async e => ({ e, st: await trackState(db, u.id, e.trackId) })))
  return (<>
    <div className="page-head"><h1>طريقي</h1><p className="lede">المحطة الجاية و نسبة إتمام كل مجال مشترك فيه.</p></div>
    <div className="home-list">{items.map(({ e, st }) => { const cur = e.track.phases.find(p => p.order === st.current)!; return (
    <section key={e.id} className="trk" aria-labelledby={`t-${e.track.slug}`}>
      <div className="trk-top">
        <div className="trk-head-text">
          <p className="eyebrow"><bdi>{e.track.title}</bdi></p>
          <h2 id={`t-${e.track.slug}`}>المحطة {cur.order}: <bdi>{cur.title}</bdi></h2>
        </div>
        <div className="ring-wrap"><ProgressRing percent={st.percent} size={56} /><span className="pct">{st.percent}%</span></div>
      </div>
      <p className="of num">اجتزت {st.passedOrders.length} من {e.track.phases.length} محطة</p>
      <div className="trk-actions"><Link className="btn" href={`/tracks/${e.track.slug}/${cur.order}`}>كمّل المحطة</Link>{' '}<Link className="linkish" href={`/tracks/${e.track.slug}`}>شوف الخط كله</Link></div>
    </section>) })}</div></>) 
}
