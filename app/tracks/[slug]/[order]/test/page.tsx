import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'اختبار المحطة', description: '20 سؤال من بنك المحطة، التصحيح على السيرفر، و الاجتياز 90% و أحسن محاولة هي اللي بتتحسب.' }
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState, drawnQuestions } from '@/lib/progress'
import { PASS_PERCENT } from '@/lib/grading'
import TestForm from './test-form'
export const dynamic = 'force-dynamic'
export default async function TestPage({ params }: { params: Promise<{ slug: string; order: string }> }) {
  const { slug, order } = await params; const u = await requireUser()
  const t = await db.track.findUnique({ where: { slug } }); if (!t) notFound()
  const p = await db.phase.findUnique({ where: { trackId_order: { trackId: t.id, order: Number(order) } } }); if (!p) notFound()
  const st = await trackState(db, u.id, t.id)
  if (!st.open.includes(p.order)) return (<><h1>{p.title}</h1><p className="flag" role="note">المحطة دي مقفولة. اجتز اللي قبلها الأول.</p><p><Link href={`/tracks/${slug}`}>ارجع للمجال</Link></p></>)
  const total = await db.phase.count({ where: { trackId: t.id } })
  const { drawn } = await drawnQuestions(db, u.id, p.id)
  const questions = drawn.map(q => ({ id: q.id, prompt: q.prompt, options: JSON.parse(q.options) as string[] }))
  const best = st.best.get(p.id) ?? null
  return (<>
    <div className="page-head">
      <div><p className="muted num">{t.title} / المحطة {p.order} من {total}</p><h1>{p.title}</h1></div>
      {best != null ? <span className="pill pill--accent">أعلى نتيجة {best}%</span> : <span className="pill pill--quiet">مفيش محاولة لسه</span>}
    </div>
    <p className="muted num">اختبار المحطة: {questions.length} سؤال، الاجتياز {PASS_PERCENT}%. مفيش مؤقت، المحاولات مش محدودة، و الأعلى هو اللي بيتحسب.</p>
    {questions.length ? <TestForm phaseId={p.id} slug={slug} order={p.order} questions={questions} /> : <p className="flag" role="note">أسئلة المحطة دي لسه بتتكتب.</p>}
    <p><Link href={`/tracks/${slug}/${p.order}`}>ارجع للمحطة</Link></p>
  </>)
}
