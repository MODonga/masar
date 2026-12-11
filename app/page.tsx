import type { Metadata } from 'next'
import Link from 'next/link'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { duration } from '@/lib/bidi'
import { firstName } from '@/lib/name'
import Welcome from './welcome'
import { ButtonLink, Card, CardHead, Badge, Ring, Bar, Stat, Icon, Railway } from './ds'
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
        <h1>أهلاً بيك، {hello}</h1>
        <p className="m-lede">لسه مفيش رحلة مفتوحة. اختار مجال من الـ{tracks.length}، و محطاته هتبقى على خط واحد، و المحطة اللي بعدها بتتفتح لما تعدي اللي قبلها.</p>
      </div>
      <div className="m-grid-3">
        <Card><h3>1. اختار مجال</h3><p className="m-muted">من الـ{tracks.length} مجال اللي تحت. تقدر تختار أكتر من مجال، كل واحد بيتابع لوحده.</p></Card>
        <Card><h3>2. اقرا و علّم على اللي خلصته</h3><p className="m-muted">كل موضوع جنبه مصدره الرسمي و درسه، و بتعلّم على اللي خلصته.</p></Card>
        <Card><h3>3. اختبر المحطة</h3><p className="m-muted">20 سؤال بيتصححوا على السيرفر، و لازم 90% عشان المحطة اللي بعدها تفتح.</p></Card>
      </div>
      <Card>
        <CardHead title="اختار مجال تبدأ بيه" hint={`${tracks.length} مجال، ${tracks.reduce((n, t) => n + t.phases.length, 0)} محطة`} />
        <ul className="m-list">
          {tracks.map(t => (<li key={t.id}>
            <Link className="m-jrow" href={`/tracks/${t.slug}`}>
              <span className="m-jrow__dot" data-track={t.slug} />
              <span>
                <span className="m-jrow__title">{t.title}</span>
                <span className="m-jrow__sub m-num">{t.phases.length} محطة · {duration(t.duration)}</span>
              </span>
              <span className="m-jrow__end"><span className="m-chev"><Icon name="chevron" size={18} /></span></span>
            </Link>
          </li>))}
        </ul>
      </Card>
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
        <h1>أهلاً بيك، {hello}</h1>
        <p className="m-lede">جاهز تكمل رحلتك النهارده؟ المحطة اللي وقفت عندها مستنياك.</p>
      </div>
      <Badge tone="primary" icon={<Icon name="target" size={13} />}>
        هدفك اليومي: <span className="m-num">{enr[0].dailyHours}</span> ساعات
      </Badge>
    </div>

    <Card tone="featured">
      <div className="m-journey">
        <div className="m-journey__text">
          <p className="m-eyebrow">رحلتك النشطة</p>
          <h2 style={{ margin: 0 }}>{active.e.track.title}</h2>
          <p className="m-muted" style={{ margin: 0 }}>
            المحطة <span className="m-num">{current.order}</span> من <span className="m-num">{active.e.track.phases.length}</span>
          </p>
          <h3 style={{ margin: 0 }}><bdi>{current.title}</bdi></h3>
        </div>
        <Ring percent={active.st.percent} size={104} label={`${active.st.percent}% من رحلة ${active.e.track.title}`} />
      </div>

      <Railway
        stops={active.e.track.phases.map((ph): RailStop =>
          active.st.passedOrders.includes(ph.order) ? 'done' : ph.order === active.st.current ? 'current' : 'locked')}
        label={`القطار واقف في المحطة ${active.st.current} من ${active.e.track.phases.length}`}
        style={{ marginBlock: 'var(--sp-6) var(--sp-5)' }}
      />

      <div className="m-journey__actions">
        <ButtonLink href={`/tracks/${active.e.track.slug}/${current.order}`} variant="primary" icon={<Icon name="train" size={17} />}>
          استكمل الرحلة
        </ButtonLink>
        <ButtonLink href={`/tracks/${active.e.track.slug}`} variant="secondary">خريطة المحطات</ButtonLink>
      </div>
      <p className="m-fine" style={{ marginBlockStart: 'var(--sp-4)' }}>
        <span className="m-num">{active.st.passedOrders.length}</span> محطة مكتملة من <span className="m-num">{active.e.track.phases.length}</span>،
        و القطار واقف في المحطة <span className="m-num">{active.st.current}</span>.
      </p>
    </Card>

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
          <div className="m-stack" style={{ gap: 'var(--sp-3)' }}>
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
        <Card tone="quiet">
          <p className="m-eyebrow">هدفك اليومي</p>
          <p style={{ fontFamily: 'var(--font-ar)', fontSize: 28, fontWeight: 700, margin: '4px 0' }} className="m-num">
            {enr[0].dailyHours} ساعات
          </p>
          <p className="m-fine">التقدّم بيتحسب على المحطات اللي عديتها، مش على الوقت. الهدف ده تذكير لنفسك.</p>
        </Card>
      </aside>
    </div>
  </div>)
}
