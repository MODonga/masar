import type { Metadata } from 'next'
import Link from 'next/link'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { duration } from '@/lib/bidi'
import { firstName } from '@/lib/name'
import Welcome from './welcome'
import { ButtonLink, Card, CardHead, Bar, Stat, Icon, Railway } from './ds'
import { fieldMark } from '@/lib/field-mark'
import type { RailStop } from './ds'
export const dynamic = 'force-dynamic'

// Two pages share the root route: the public one for a visitor with no session, and the learner's own
// dashboard for everyone else. The app itself stays behind the login; only this page answers without
// a session, so nobody is asked to create an account before seeing what the platform is.
export async function generateMetadata(): Promise<Metadata> {
  const u = await currentUser()
  if (!u) return { title: 'مسار — تعلّم برمجة بمصادر رسمية', description: 'منصة تعلّم برمجة بالعربي: 11 مجال، كل مجال محطات، دروس بمصادر رسمية و مخرجات متشغّلة، و اختبار لكل محطة. شوف المنصة قبل ما تعمل حساب.' }
  return { title: 'طريقي في مسار التعلّم', description: 'لوحة متابعتك: المحطة اللي انت فيها، نسبة إتمام كل رحلة، و إنجازاتك.' }
}

const dateLabel = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Cairo',
}).format(new Date())

export default async function Home() {
  const u = await currentUser()
  if (!u) return <Welcome />
  const enr = await db.enrollment.findMany({
    where: { userId: u.id }, orderBy: { startedAt: 'asc' },
    include: { track: { include: { phases: { orderBy: { order: 'asc' } } } } },
  })
  const hello = firstName(u.name)

  if (!enr.length) {
    const tracks = await db.track.findMany({ where: { phases: { some: {} } }, orderBy: { order: 'asc' }, include: { phases: { select: { order: true } } } })
    return (<div className="m-page m-stack">
      <div>
        <p className="m-eyebrow">{dateLabel}</p>
        <h1 className="m-page-title">أهلاً بيك، {hello}</h1>
        <p className="m-lede">لسه مفيش رحلة مفتوحة. اختار مجال من الـ{tracks.length}، و محطاته هتبقى على خط واحد، و المحطة اللي بعدها بتتفتح لما تعدي اللي قبلها.</p>
      </div>
      <ol className="m-steps">
        <li className="m-step">
          <span className="m-step__n m-num">1</span>
          <p className="m-step__t">اختار مجال</p>
          <p className="m-step__d">من الـ{tracks.length} مجال اللي تحت. تقدر تختار أكتر من مجال، كل واحد بيتابع لوحده.</p>
        </li>
        <li className="m-step">
          <span className="m-step__n m-num">2</span>
          <p className="m-step__t">اقرا و علّم على اللي خلصته</p>
          <p className="m-step__d">كل موضوع جنبه مصدره الرسمي و درسه، و بتعلّم على اللي خلصته.</p>
        </li>
        <li className="m-step">
          <span className="m-step__n m-num">3</span>
          <p className="m-step__t">اختبر المحطة</p>
          <p className="m-step__d">20 سؤال بيتصححوا على السيرفر، و لازم 90% عشان المحطة اللي بعدها تفتح.</p>
        </li>
      </ol>
      <section aria-labelledby="pick-title">
        <div className="m-head">
          <h2 id="pick-title" className="m-m0">اختار مجال تبدأ بيه</h2>
          <p className="m-fine"><span className="m-num">{tracks.length}</span> مجال، <span className="m-num">{tracks.reduce((n, t) => n + t.phases.length, 0)}</span> محطة</p>
        </div>
        <ul className="m-rows">
          {tracks.map(t => (<li key={t.id}>
            <Link className="m-lrow" href={`/tracks/${t.slug}`}>
              <span className="m-lrow__mark"><Icon name={fieldMark(t.slug)} size={20} /></span>
              <span className="m-lrow__main">
                <span className="m-lrow__title"><bdi>{t.title}</bdi></span>
                <span className="m-lrow__meta"><span className="m-num">{t.phases.length}</span> محطة · {duration(t.duration)}</span>
              </span>
              <span className="m-lrow__end"><Icon name="chevron" size={18} /></span>
            </Link>
          </li>))}
        </ul>
      </section>
    </div>)
  }

  const journeys = await Promise.all(enr.map(async e => {
    const st = await trackState(db, u.id, e.trackId)
    const lessons = await db.lesson.findMany({
      where: { trackSlug: e.track.slug, phaseOrder: { in: st.passedOrders } },
      select: { estMinutes: true },
    })
    const minutes = lessons.reduce((n, l) => n + l.estMinutes, 0)
    const best = [...st.best.values()]
    return { e, st, hours: Math.round(minutes / 60), best }
  }))

  const active = [...journeys].sort((a, b) => (b.st.passedOrders.length - a.st.passedOrders.length) || (a.e.startedAt.getTime() - b.e.startedAt.getTime()))[0]
  const totalStations = journeys.reduce((n, j) => n + j.e.track.phases.length, 0)
  const doneStations = journeys.reduce((n, j) => n + j.st.passedOrders.length, 0)
  const hours = journeys.reduce((n, j) => n + j.hours, 0)
  const current = active.e.track.phases.find(p => p.order === active.st.current) ?? active.e.track.phases[0]
  const perfect = journeys.some(j => j.best.some(s => s === 100))
  const mastered = journeys.some(j => j.st.percent === 100)

  const achievements = [
    { key: 'first', title: 'أول محطة', note: 'اجتزت أول محطة في مسار', on: doneStations >= 1, icon: 'flag' as const },
    { key: 'perfect', title: 'درجة كاملة', note: '100% في اختبار محطة', on: perfect, icon: 'spark' as const },
    { key: 'three', title: 'ثلاث محطات', note: 'ثلاث محطات ورا بعض', on: doneStations >= 3, icon: 'trophy' as const },
    { key: 'master', title: 'خبير الرحلة', note: 'خلّصت رحلة كاملة', on: mastered, icon: 'target' as const },
  ]

  return (<div className="m-page m-stack">
    <div className="m-spread">
      <div>
        <p className="m-eyebrow">{dateLabel}</p>
        <h1 className="m-page-title">أهلاً بيك، {hello}</h1>
        <p className="m-lede">جاهز تكمل رحلتك النهارده؟ المحطة اللي وقفت عندها مستنياك.</p>
      </div>
      <p className="m-fine">هدفك اليومي <span className="m-num">{enr[0].dailyHours}</span> ساعات</p>
    </div>

    <article className="m-hero" data-track={active.e.track.slug}>
      <div className="m-hero__top">
        <span className="m-mark"><Icon name="train" size={22} /></span>
        <div className="m-hero__head">
          <p className="m-eyebrow">رحلتك النشطة</p>
          <h2 className="m-hero__title">{active.e.track.title}</h2>
          <p className="m-hero__sub">المحطة <span className="m-num">{current.order}</span> من <span className="m-num">{active.e.track.phases.length}</span> · <bdi>{current.title}</bdi></p>
        </div>
        <p className="m-hero__pct m-num">{active.st.percent}<span>%</span></p>
      </div>
      <Bar percent={active.st.percent} tall />

      <Railway
        stops={active.e.track.phases.map((ph): RailStop =>
          active.st.passedOrders.includes(ph.order) ? 'done' : ph.order === active.st.current ? 'current' : 'locked')}
        label={`القطار واقف في المحطة ${active.st.current} من ${active.e.track.phases.length}`}
      />

      <div className="m-hero__foot">
        <p className="m-fine">
          <span className="m-num">{active.st.passedOrders.length}</span> محطة مكتملة من <span className="m-num">{active.e.track.phases.length}</span>،
          و القطار واقف في المحطة <span className="m-num">{active.st.current}</span>.
        </p>
        <div className="m-row">
          <ButtonLink href={`/tracks/${active.e.track.slug}/${current.order}`} variant="primary" icon={<Icon name="train" size={17} />}>
            استكمل الرحلة
          </ButtonLink>
          <ButtonLink href={`/tracks/${active.e.track.slug}`} variant="secondary">خريطة المحطات</ButtonLink>
        </div>
      </div>
    </article>

    <div className="m-grid-3">
      <Stat value={String(doneStations).padStart(2, '0')} label="محطة مكتملة" />
      <Stat value={totalStations} label="إجمالي المحطات في رحلاتك" />
      <Stat value={hours} label="ساعة تعلّم (مدد الدروس اللي عديتها)" />
    </div>

    <div className="m-split">
      <Card>
        <CardHead title="رحلاتك التعليمية" hint={`${journeys.length} رحلة مفتوحة`} />
        <ul className="m-list">
          {journeys.map(({ e, st }) => {
            const cur = e.track.phases.find(p => p.order === st.current) ?? e.track.phases[0]
            return (<li key={e.id}>
              <Link className="m-jrow" href={`/tracks/${e.track.slug}`}>
                <span className="m-jrow__dot" data-track={e.track.slug} />
                <span>
                  <span className="m-jrow__title">{e.track.title}</span>
                  <span className="m-jrow__sub">
                    {st.passedOrders.length === 0
                      ? 'لم تبدأ الرحلة بعد'
                      : <>المحطة <span className="m-num">{cur.order}</span> من <span className="m-num">{e.track.phases.length}</span></>}
                  </span>
                </span>
                <span className="m-jrow__end">
                  <span className="m-jrow__bar"><Bar percent={st.percent} /></span>
                  <span className="m-fine m-num">{st.percent}%</span>
                </span>
              </Link>
            </li>)
          })}
        </ul>
      </Card>

      <aside className="m-stack">
        <Card>
          <CardHead title="إنجازاتك" hint="اللي فتحته من أول رحلتك" />
          <div className="m-stack m-gap-3">
            {achievements.map(a => (
              <div key={a.key} className={`m-ach${a.on ? '' : ' m-ach--locked'}`}>
                <span className="m-ach__icon"><Icon name={a.on ? a.icon : 'lock'} size={20} /></span>
                <span>
                  <p className="m-ach__t">{a.title}</p>
                  <p className="m-ach__d">{a.on ? a.note : 'لسه مقفولة'}</p>
                </span>
              </div>
            ))}
          </div>
        </Card>
        <div>
          <p className="m-eyebrow">هدفك اليومي</p>
          <p className="m-figure m-num">{enr[0].dailyHours} ساعات</p>
          <p className="m-fine">التقدّم بيتحسب على المحطات اللي عديتها، مش على الوقت. الهدف ده تذكير لنفسك.</p>
        </div>
      </aside>
    </div>
  </div>)
}
