import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'اختبار المحطة', description: '20 سؤال من بنك المحطة، التصحيح على السيرفر، و الاجتياز 90% و أحسن محاولة هي اللي بتتحسب.' }
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState, drawnQuestions } from '@/lib/progress'
import { PASS_PERCENT } from '@/lib/grading'
import { Badge, ButtonLink, Card, CardHead, Icon, Railway, type RailStop } from '@/app/ds'
import TestForm from './test-form'
export const dynamic = 'force-dynamic'

export default async function TestPage({ params }: { params: Promise<{ slug: string; order: string }> }) {
  const { slug, order } = await params; const u = await requireUser()
  const t = await db.track.findUnique({ where: { slug } }); if (!t) notFound()
  const p = await db.phase.findUnique({ where: { trackId_order: { trackId: t.id, order: Number(order) } } }); if (!p) notFound()
  const st = await trackState(db, u.id, t.id)

  if (!st.open.includes(p.order)) {
    const prev = await db.phase.findFirst({ where: { trackId: t.id, order: { lt: p.order } }, orderBy: { order: 'desc' } })
    const orders = await db.phase.findMany({ where: { trackId: t.id }, orderBy: { order: 'asc' }, select: { order: true } })
    const stops = orders.map(ph => (st.passedOrders.includes(ph.order) ? 'done' : ph.order === st.current ? 'current' : 'locked') as RailStop)
    return (<div className="m-page m-stack" data-track={slug}>
      <nav className="m-fine" aria-label="مسار التنقل">
        <Link href={`/tracks/${slug}`}>{t.title}</Link> / المحطة <span className="m-num">{p.order}</span>
      </nav>
      <p className="m-eyebrow">اختبار المحطة</p>
      <h1 className="m-page-title"><bdi>{p.title}</bdi></h1>
      <div className="m-note m-note--warn">
        <Icon name="lock" size={18} />
        <span><b>المحطة دي لسه مقفولة.</b> الاختبار بيفتح لما تجتاز المحطة اللي قبلها.</span>
      </div>

      {prev && <Card>
        <CardHead title="المحطة اللي قبلها" hint={<span>المحطة <span className="m-num">{prev.order}</span></span>} />
        <p className="m-muted"><bdi>{prev.title}</bdi></p>
        <div className="m-row m-mt-4">
          <ButtonLink href={`/tracks/${slug}/${prev.order}`} variant="primary" icon={<Icon name="train" size={17} />}>
            افتح المحطة <span className="m-num">{prev.order}</span>
          </ButtonLink>
          <ButtonLink href={`/tracks/${slug}`} variant="secondary">خريطة المحطات</ButtonLink>
        </div>
      </Card>}

      <Card>
        <CardHead title="الرحلة كلها" hint={<span><span className="m-num">{orders.length}</span> محطة</span>} />
        <Railway stops={stops} label={`القطار واقف في المحطة ${st.current} من ${orders.length}`} />
        <p className="m-fine m-mt-4">المحطات اللي عديتها بتفضل مفتوحة، واللي جاية بتتفتح محطة ورا محطة.</p>
      </Card>
    </div>)
  }

  const total = await db.phase.count({ where: { trackId: t.id } })
  const { drawn } = await drawnQuestions(db, u.id, p.id)
  const questions = drawn.map(q => ({ id: q.id, prompt: q.prompt, options: JSON.parse(q.options) as string[] }))
  const best = st.best.get(p.id) ?? null

  return (<div className="m-page m-stack" data-track={slug}>
    <nav className="m-fine" aria-label="مسار التنقل">
      <Link href={`/tracks/${slug}`}>{t.title}</Link> / <Link href={`/tracks/${slug}/${p.order}`}>المحطة <span className="m-num">{p.order}</span></Link> / الاختبار
    </nav>

    <div className="m-spread">
      <div>
        <p className="m-eyebrow">المحطة <span className="m-num">{p.order}</span> من <span className="m-num">{total}</span></p>
        <h1 className="m-page-title"><bdi>{p.title}</bdi></h1>
        <p className="m-lede">اختبار المحطة: <span className="m-num">{questions.length}</span> سؤال من بنك المحطة، و التصحيح على السيرفر.</p>
      </div>
      <div className="m-row">
        {best != null
          ? <Badge tone="success" icon={<Icon name="check" size={12} />}>أعلى نتيجة <span className="m-num">{best}%</span></Badge>
          : <Badge tone="neutral">مفيش محاولة لسه</Badge>}
        <Badge tone="outline">الاجتياز <span className="m-num">{PASS_PERCENT}%</span></Badge>
      </div>
    </div>

    <div className="m-note m-note--info">
      <Icon name="clock" size={18} />
      <span>مفيش مؤقت، و المحاولات مش محدودة، و الأعلى هو اللي بيتحسب. المحطة بتتفتح لما تعدي <span className="m-num">{PASS_PERCENT}%</span> أو أكتر.</span>
    </div>

    {questions.length
      ? <TestForm phaseId={p.id} slug={slug} order={p.order} questions={questions} />
      : <div className="m-note m-note--warn"><Icon name="book" size={18} /><span>أسئلة المحطة دي لسه بتتكتب. ارجع للمحطة و كمّل مواضيعها، و الاختبار بيفتح لما الأسئلة تتنشر.</span></div>}

    <p className="m-fine"><Link href={`/tracks/${slug}/${p.order}`}>ارجع للمحطة</Link></p>
  </div>)
}
