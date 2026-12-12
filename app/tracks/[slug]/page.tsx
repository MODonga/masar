import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'خريطة المحطات — رحلة التعلّم', description: 'محطات المسار على خط واحد: اللي عديتها، المحطة اللي انت فيها، و اللي لسه مقفولة.' }
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { PASS_PERCENT, passed } from '@/lib/grading'
import { mixed, duration } from '@/lib/bidi'
import { Button, ButtonLink, Card, CardHead, Bar, Station, Icon, StateBadge, Railway } from '@/app/ds'
import type { StationState, RailStop } from '@/app/ds'
import { enroll } from '../../actions'
export const dynamic = 'force-dynamic'

export default async function TrackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const u = await requireUser()
  const t = await db.track.findUnique({ where: { slug }, include: { phases: { orderBy: { order: 'asc' } } } })
  if (!t) notFound()
  const enrolled = await db.enrollment.findUnique({ where: { userId_trackId: { userId: u.id, trackId: t.id } } })
  const st = await trackState(db, u.id, t.id)
  const detailed = t.phases.some(p => p.topics !== '[]')
  const tools: string[] = JSON.parse(t.tools)
  const projects: string[] = JSON.parse(t.projects)
  const current = t.phases.find(p => p.order === st.current) ?? t.phases[0]

  return (<div className="m-page m-stack" data-track={t.slug}>
    <div className="m-spread">
      <div>
        <p className="m-eyebrow">رحلتك التعليمية</p>
        <h1 className="m-page-title">{t.title}</h1>
        <p className="m-lede">{mixed(t.goal)}</p>
      </div>
      <p className="m-counts">
        <span className="m-num">{t.phases.length}</span> محطة · المدة {duration(t.duration)}
        {enrolled && <> · القطار في المحطة <span className="m-num">{st.current}</span></>}
      </p>
    </div>

    {!enrolled && <div className="m-note m-note--info">
      <Icon name="flag" size={18} />
      <span>انت لسه مسجلتش في الرحلة دي. المحطات بتتقرا، بس التقدم و الاختبار بيتحسبوا بعد ما تبدأ. <Link href={`#start`}>ابدأ الرحلة</Link></span>
    </div>}

    <article className="m-hero">
      <div className="m-hero__top">
        <span className="m-mark"><Icon name="map" size={22} /></span>
        <div className="m-hero__head">
          <p className="m-eyebrow">التقدم في الرحلة</p>
          <p className="m-hero__sub">
            <span className="m-num">{st.passedOrders.length}</span> محطة عديتها من <span className="m-num">{t.phases.length}</span>
            {enrolled ? <> · القطار في المحطة <span className="m-num">{current.order}</span> · <bdi>{current.title}</bdi></> : null}
          </p>
        </div>
        <p className="m-hero__pct m-num">{st.percent}<span>%</span></p>
      </div>
      <Bar percent={st.percent} tall />

      <Railway
        stops={t.phases.map((ph): RailStop =>
          st.passedOrders.includes(ph.order) ? 'done'
            : enrolled && ph.order === st.current ? 'current'
              : st.open.includes(ph.order) ? 'ahead' : 'locked')}
        label={enrolled ? `القطار واقف في المحطة ${st.current} من ${t.phases.length}` : `${t.phases.length} محطة، أول واحدة مفتوحة`}
      />

      <div className="m-hero__foot">
        <p className="m-fine">{enrolled ? <>القطار واقف في المحطة <span className="m-num">{st.current}</span></> : 'أول محطة مفتوحة، و الباقي بيتفتح محطة ورا محطة.'}</p>
        <div className="m-row">
        {enrolled
          ? <ButtonLink variant="primary" href={`/tracks/${slug}/${current.order}`} icon={<Icon name="train" size={17} />}>كمّل من المحطة {current.order}</ButtonLink>
          // The label promises a start, so the button starts: it is the enroll form itself, and the
          // page comes back with the train parked on station 1. It used to be an anchor to #start,
          // which only scrolled to the same form further down and looked like nothing happened.
          : <form action={enroll}>
            <input type="hidden" name="slug" value={t.slug} />
            <Button type="submit" variant="primary" icon={<Icon name="flag" size={17} />}>ابدأ الرحلة</Button>
          </form>}
        <ButtonLink variant="ghost" href="/">رجوع للوحة</ButtonLink>
        </div>
      </div>
    </article>

    <div className="m-split">
      <section aria-labelledby="rail-title" className="m-stack">
        <div className="m-spread">
          <h2 id="rail-title" className="m-m0">المحطات</h2>
          <ul className="m-legend">
            <li><i className="m-legend__dot--done" /> اجتزتها</li>
            <li><i className="m-legend__dot--here" /> أنت هنا</li>
            <li><i className="m-legend__dot--locked" /> مقفولة</li>
          </ul>
        </div>
        <ol className="m-rail" aria-label="محطات الرحلة">
          {t.phases.map(p => {
            const open = st.open.includes(p.order)
            const done = st.passedOrders.includes(p.order)
            const score = st.best.get(p.id) ?? null
            const state: StationState = done ? 'completed'
              : enrolled && p.order === st.current ? 'current'
                : score != null && !passed(score) ? 'failed'
                  : open ? 'open' : 'locked'
            const href = open ? `/tracks/${slug}/${p.order}` : undefined
            return (<Station key={p.id} n={p.order} title={<bdi>{p.title}</bdi>} state={state} href={href}
              sub={state === 'current' ? 'أنت هنا، كمّل متطلبات المحطة عشان القطار يتحرك' : p.month || undefined}
              meta={<>
                {score != null && <span className="m-fine m-num">أحسن محاولة {score}%</span>}
                {!open && <span className="m-fine">بتفتح بعد المحطة {p.order - 1}</span>}
                {state === 'current' && <span className="m-train"><span className="m-train__icon"><Icon name="train" size={12} /></span>القطار هنا</span>}
              </>}>
              {!detailed && p.topics === '[]' && <span className="m-fine">(عنوان بس)</span>}
            </Station>)
          })}
        </ol>
        {!detailed && <p className="m-note">
          <Icon name="book" size={18} />
          <span><b>المجال ده عناوين مراحل بس.</b> المنهج الأصلي كتب عنوان كل مرحلة و مشاريعه و معيار الإتقان، من غير بنود مواضيع و لا شرح. اللي هتعمله هنا: تتعلم من برة و تسجل تقدمك و درجاتك.</span>
        </p>}
      </section>

      <aside className="m-stack">
        <Card id="start">
          <CardHead title="عن الرحلة" hint={`${t.phases.length} محطة · ${duration(t.duration)}`} />
          <div className="m-stack m-gap-4">
            <div>
              <p className="m-eyebrow">الهدف</p>
              <p className="m-muted">{mixed(t.goal)}</p>
            </div>
            {!!tools.length && <div>
              <p className="m-eyebrow">الأدوات</p>
              <p className="m-muted">{tools.map(x => <span key={x}><bdi>{x}</bdi>{' · '}</span>)}</p>
            </div>}
            {!!projects.length && <div>
              <p className="m-eyebrow">المشاريع</p>
              <ul className="m-muted m-bullets">
                {projects.map(p => <li key={p}>{p}</li>)}
              </ul>
            </div>}
            {t.mastery && <div>
              <p className="m-eyebrow">معيار الإتقان</p>
              <p className="m-muted">{mixed(t.mastery)}</p>
            </div>}
            <div className="m-note">
              <Icon name="check" size={18} />
              <span>المحطة بتتفتح لما تعدي اختبار اللي قبلها بدرجة <b className="m-num">{PASS_PERCENT}%</b> أو أكتر، و الاختبار بيتصحح على السيرفر.</span>
            </div>
            {!enrolled && <form action={enroll}>
              <input type="hidden" name="slug" value={t.slug} />
              <button className="m-btn m-btn--primary m-btn--block">ابدأ المجال ده</button>
            </form>}
          </div>
        </Card>
        <Card tone="quiet">
          <p className="m-eyebrow">حالة المحطات</p>
          <div className="m-row m-gap-2 m-mt-2">
            <StateBadge state="completed" /><StateBadge state="current" /><StateBadge state="locked" />
          </div>
        </Card>
      </aside>
    </div>
  </div>)
}
