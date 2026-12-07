import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { drawQuestions, TEST_SIZE, PASS_PERCENT } from '@/lib/grading'
import TestForm from './test-form'
export const dynamic = 'force-dynamic'
export default async function TestPage({ params }: { params: Promise<{ slug: string; order: string }> }) {
  const { slug, order } = await params; const u = await requireUser()
  const t = await db.track.findUnique({ where: { slug } }); if (!t) notFound()
  const p = await db.phase.findUnique({ where: { trackId_order: { trackId: t.id, order: Number(order) } } }); if (!p) notFound()
  const st = await trackState(db, u.id, t.id)
  if (!st.open.includes(p.order)) return (<main><h1>{p.title}</h1><p className="flag" role="note">المحطة دي مقفولة. اجتز اللي قبلها الأول.</p><p><Link href={`/tracks/${slug}`}>ارجع للمجال</Link></p></main>)
  const total = await db.phase.count({ where: { trackId: t.id } })
  const pool = await db.question.findMany({ where: { phaseKey: `${slug}/${p.order}` } })
  const attempts = await db.quizAttempt.count({ where: { userId: u.id, phaseId: p.id } })
  const picked = drawQuestions(pool, TEST_SIZE, `${u.id}:${p.id}:${attempts}`)
  const questions = picked.map(q => ({ id: q.id, prompt: q.prompt, options: JSON.parse(q.options) as string[] }))
  const best = st.best.get(p.id) ?? null
  return (<main>
    <p className="muted num">{t.title} / المحطة {p.order} من {total}</p>
    <h1>{p.title}</h1>
    <p className="muted num">اختبار المحطة: {questions.length} سؤال، الاجتياز {PASS_PERCENT}%. مفيش مؤقت، المحاولات مش محدودة، و الأعلى هو اللي بيتحسب.</p>
    {best != null && <p className="num"><b>أعلى نتيجة لحد دلوقتي:</b> {best}%</p>}
    {questions.length ? <TestForm phaseId={p.id} slug={slug} order={p.order} questions={questions} /> : <p className="flag" role="note">أسئلة المحطة دي لسه بتتكتب.</p>}
    <p><Link href={`/tracks/${slug}/${p.order}`}>ارجع للمحطة</Link></p>
  </main>)
}
