import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'خريطة المحطات — رحلة التعلّم', description: 'محطات المسار على خط واحد: اللي عديتها، المحطة اللي انت فيها، و اللي لسه مقفولة.' }
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { PASS_PERCENT, passed } from '@/lib/grading'
import { mixed, duration } from '@/lib/bidi'
import { ButtonLink, Card, CardHead, Badge, Ring, Station, Icon, StateBadge, Railway } from '@/app/ds'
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
        <h1 style={{ margin: '4px 0 8px' }}>{t.title}</h1>
        <p className="m-lede">{mixed(t.goal)}</p>
      </div>
      <div className="m-row">
        <Badge tone="neutral">{t.phases.length} محطة</Badge>
        <Badge tone="outline">المدة: {duration(t.duration)}</Badge>
        {enrolled && <Badge tone="primary" icon={<Icon name="train" size={12} />}>المحطة {st.current}</Badge>}
      </div>
    </div>

    {!enrolled && <div className="m-note m-note--info">
      <Icon name="flag" size={18} />
      <span>انت لسه مسجلتش في الرحلة دي. المحطات بتتقرا، بس التقدم و الاختبار بيتحسبوا بعد ما تبدأ. <Link href={`#start`}>ابدأ الرحلة</Link></span>
    </div>}

    <Card tone="featured">
      <div className="m-journey">
        <div className="m-journey__text">
          <p className="m-eyebrow">التقدم في الرحلة</p>
          <p style={{ fontFamily: 'var(--font-ar)', fontSize: 26, fontWeight: 700, margin: 0 }}>
            <span className="m-num">{st.passedOrders.length}</span> من <span className="m-num">{t.phases.length}</span> محطة
          </p>
          {enrolled
            ? <><p className="m-muted" style={{ margin: 0 }}>القطار واقف في المحطة <span className="m-num">{current.order}</span></p>
              <h3 style={{ margin: 0 }}><bdi>{current.title}</bdi></h3></>
            : <p className="m-muted">أول محطة مفتوحة، و الباقي بيتفتح محطة ورا محطة.</p>}
        </div>
        <Ring percent={st.percent} size={96} />
      </div>

      <Railway
        stops={t.phases.map((ph): RailStop =>
          st.passedOrders.includes(ph.order) ? 'done'
            : enrolled && ph.order === st.current ? 'current'
              : st.open.includes(ph.order) ? 'ahead' : 'locked')}
        label={enrolled ? `القطار واقف في المحطة ${st.current} من ${t.phases.length}` : `${t.phases.length} محطة، أول واحدة مفتوحة`}
        style={{ marginBlock: 'var(--sp-6) var(--sp-5)' }}
      />

      <div className="m-journey__actions">
        {enrolled
          ? <ButtonLink variant="primary" href={`/tracks/${slug}/${current.order}`} icon={<Icon name="train" size={17} />}>كمّل من المحطة {current.order}</ButtonLink>
          : <ButtonLink variant="primary" href="#start" icon={<Icon name="flag" size={17} />}>ابدأ الرحلة</ButtonLink>}
        <ButtonLink variant="secondary" href="/">رجوع للوحة</ButtonLink>
      </div>
    </Card>

    <div className="m-split">
      <section aria-labelledby="rail-title" className="m-stack">
        <div className="m-spread">
          <h2 id="rail-title" style={{ margin: 0 }}>المحطات</h2>
          <ul className="m-legend">
            <li><i style={{ background: 'var(--success)' }} /> اجتزتها</li>
            <li><i style={{ background: 'var(--primary)' }} /> أنت هنا</li>
            <li><i style={{ background: 'var(--surface-3)', border: '1px solid var(--line-strong)' }} /> مقفولة</li>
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
          <div className="m-stack" style={{ gap: 'var(--sp-4)' }}>
            <div>
              <p className="m-eyebrow">الهدف</p>
              <p className="m-muted">{mixed(t.goal)}</p>
            </div>
            {!!tools.length && <div>
              <p className="m-eyebrow">الأدوات</p>
              <div className="m-row" style={{ gap: 'var(--sp-2)' }}>
                {tools.map(x => <Badge key={x} tone="neutral">{x}</Badge>)}
              </div>
            </div>}
            {!!projects.length && <div>
              <p className="m-eyebrow">المشاريع</p>
              <ul style={{ margin: 0, paddingInlineStart: '1.1em' }} className="m-muted">
                {projects.map(p => <li key={p} style={{ marginBlock: 2 }}>{p}</li>)}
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
          <div className="m-row" style={{ gap: 'var(--sp-2)', marginBlockStart: 'var(--sp-2)' }}>
            <StateBadge state="completed" /><StateBadge state="current" /><StateBadge state="locked" />
          </div>
        </Card>
      </aside>
    </div>
  </div>)
}
