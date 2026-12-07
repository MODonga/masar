'use client'
import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { submitTest } from '../../../../actions'
type Q = { id: string; prompt: string; options: string[] }
export default function TestForm({ phaseId, slug, order, questions }: { phaseId: string; slug: string; order: number; questions: Q[] }) {
  const [s, a, pending] = useActionState(submitTest, null as { error?: string; ok?: string } | null)
  const router = useRouter()
  useEffect(() => {
    if (!s?.ok) return
    router.push(`/tracks/${slug}/${order}`)
    router.refresh()
  }, [s, slug, order, router])
  return (<form action={a} className="stack wide">
    <input type="hidden" name="phaseId" value={phaseId} />
    <input type="hidden" name="slug" value={slug} />
    <input type="hidden" name="order" value={order} />
    <input type="hidden" name="questionIds" value={questions.map(q => q.id).join(',')} />
    <ol className="quiz">
      {questions.map((q, i) => (<li key={q.id}>
        <p className="q">{q.prompt}</p>
        {q.options.map((o, oi) => (<label key={oi} className="opt"><input type="radio" name={`a${i}`} value={oi} required /> <span>{o}</span></label>))}
      </li>))}
    </ol>
    {s?.error && <p className="err" role="alert">{s.error}</p>}
    <button className="btn" disabled={pending}>{pending ? 'بنصحح…' : 'سلّم الاختبار'}</button>
  </form>)
}
