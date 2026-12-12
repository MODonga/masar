import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'المجالات المتاحة', description: '11 مجال تعلّم، كل مجال رحلة بمحطاتها و مصادرها الرسمية، و اختبار لكل محطة.' }
import Link from 'next/link'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { mixed, duration } from '@/lib/bidi'
import { Bar, ButtonLink, Icon, type IconName } from '@/app/ds'
export const dynamic = 'force-dynamic'

// Each field keeps its own mark, so the grid reads as eleven different journeys rather than one card
// repeated eleven times. The colour comes from --track-<slug> in tokens.css.
const MARK: Record<string, IconName> = {
  backend: 'code',
  web: 'layout',
  'ui-design': 'palette',
  pentesting: 'shield',
  mobile: 'phone',
  devops: 'server',
  'data-engineering': 'database',
  'qa-automation': 'bug',
  desktop: 'monitor',
  'game-dev': 'gamepad',
  odoo: 'boxes',
}

export default async function Tracks() {
  const u = await requireUser()
  const tracks = await db.track.findMany({ where: { phases: { some: {} } }, orderBy: { order: 'asc' }, include: { phases: { select: { topics: true, order: true } } } })
  const enrollments = await db.enrollment.findMany({ where: { userId: u.id } })
  const mine = new Map(enrollments.map(e => [e.trackId, e]))
  const states = new Map(await Promise.all(enrollments.map(async e => [e.trackId, await trackState(db, u.id, e.trackId)] as const)))
  const stations = tracks.reduce((n, t) => n + t.phases.length, 0)
  const joined = tracks.filter(t => mine.has(t.id))
  const rest = tracks.filter(t => !mine.has(t.id))

  return (<div className="m-page m-stack">
    <div>
      <p className="m-eyebrow">المجالات</p>
      <h1 className="m-page-title">اختار طريقك</h1>
      <p className="m-lede">كل مجال رحلة لوحده: محطات بالترتيب، كل محطة ليها دروسها و اختبارها، و المحطة اللي بعدها بتتفتح لما تعدي اللي قبلها.</p>
      <p className="m-counts"><span className="m-num">{tracks.length}</span> مجال · <span className="m-num">{stations}</span> محطة · <span className="m-num">{joined.length}</span> منهم بدأتهم</p>
    </div>

    {joined.length > 0 && <section aria-label="رحلاتك" className="m-stack">
      {joined.map(t => {
        const st = states.get(t.id)!
        const cur = t.phases.find(ph => ph.order === st.current) ?? t.phases[0]
        return (<article key={t.id} className="m-hero" data-track={t.slug}>
          <div className="m-hero__top">
            <span className="m-mark"><Icon name={MARK[t.slug] ?? 'map'} size={22} /></span>
            <div className="m-hero__head">
              <p className="m-eyebrow">رحلتك الحالية</p>
              <h2 className="m-hero__title"><bdi>{t.title}</bdi></h2>
              <p className="m-hero__sub">القطار واقف في المحطة <span className="m-num">{cur.order}</span> من <span className="m-num">{t.phases.length}</span></p>
            </div>
            <p className="m-hero__pct m-num">{st.percent}<span>%</span></p>
          </div>
          <Bar percent={st.percent} tall />
          <div className="m-hero__foot">
            <p className="m-fine"><span className="m-num">{st.passedOrders.length}</span> محطة عديتها من <span className="m-num">{t.phases.length}</span> · المدة {duration(t.duration)}</p>
            <div className="m-row">
              <ButtonLink href={`/tracks/${t.slug}/${cur.order}`} variant="primary" icon={<Icon name="train" size={17} />}>كمّل من المحطة <span className="m-num">{cur.order}</span></ButtonLink>
              <ButtonLink href={`/tracks/${t.slug}`} variant="ghost">خريطة المحطات</ButtonLink>
            </div>
          </div>
        </article>)
      })}
    </section>}

    <section aria-labelledby="rest-title">
      <div className="m-head">
        <h2 id="rest-title" className="m-m0">باقي المجالات</h2>
        <p className="m-fine">نفس المنهج، بتبدأ من المحطة الأولى.</p>
      </div>
      <ul className="m-rows">
        {rest.map(t => {
          const hasTopics = t.phases.some(ph => ph.topics !== '[]')
          return (<li key={t.id}>
            <Link href={`/tracks/${t.slug}`} className="m-lrow">
              <span className="m-lrow__mark"><Icon name={MARK[t.slug] ?? 'map'} size={20} /></span>
              <span className="m-lrow__main">
                <span className="m-lrow__title"><bdi>{t.title}</bdi></span>
                <span className="m-lrow__meta">
                  <span className="m-num">{t.phases.length}</span> محطة · {duration(t.duration)} · من الصفر للاحتراف
                  {!hasTopics && <> · <span className="m-lnote">عناوين بس</span></>}
                </span>
              </span>
              <span className="m-lrow__end"><Icon name="chevron" size={18} /></span>
            </Link>
          </li>)
        })}
      </ul>
      <p className="m-fine m-mt-4">المدد دي تقديرات من المنهج الأصلي، ومش مؤكدة. والمجالات اللي عليها عناوين بس منهجها فيه عنوان كل مرحلة من غير بنود مواضيع ولا شرح.</p>
    </section>
  </div>)
}
