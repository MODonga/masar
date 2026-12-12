'use client'
import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { submitTest } from '../../../../actions'
import { mixed } from '@/lib/bidi'
import { Code, isCode } from '@/app/ds/Code'
import { Icon } from '@/app/ds/icons'

type Q = { id: string; prompt: string; options: string[] }

// The exam: one card per question, every option a full-width target, and a bar that keeps the
// submit and the count of what is left in reach. The server draws the questions, so the ids travel
// with the form and a set that does not match the drawing is refused rather than graded.
export default function TestForm({ phaseId, slug, order, questions }: { phaseId: string; slug: string; order: number; questions: Q[] }) {
  const [s, a, pending] = useActionState(submitTest, null as { error?: string; ok?: string } | null)
  const [answered, setAnswered] = useState(0)
  const router = useRouter()
  useEffect(() => {
    if (!s?.ok) return
    router.push(`/tracks/${slug}/${order}`)
    router.refresh()
  }, [s, slug, order, router])

  // Count the questions that have an answer by reading the form itself, so the number cannot drift
  // from the radios the browser will actually submit.
  function countAnswered(form: HTMLFormElement | null) {
    if (!form) return
    const names = new Set<string>()
    form.querySelectorAll<HTMLInputElement>('input[type=radio]:checked').forEach(i => names.add(i.name))
    setAnswered(names.size)
  }

  const left = questions.length - answered
  return (<form action={a} className="m-quiz" onChange={e => countAnswered(e.currentTarget)}>
    <input type="hidden" name="phaseId" value={phaseId} />
    <input type="hidden" name="slug" value={slug} />
    <input type="hidden" name="order" value={order} />
    <input type="hidden" name="questionIds" value={questions.map(q => q.id).join(',')} />

    <ol className="m-quiz__list">
      {questions.map((q, i) => (<li key={q.id} className="m-q">
        <p className="m-q__head">
          <span className="m-q__n">{i + 1}</span>
          <span className="m-fine">من <span className="m-num">{questions.length}</span></span>
        </p>
        <p className="m-q__prompt">{mixed(q.prompt)}</p>
        <div className="m-opts">
          {q.options.map((o, oi) => (<label key={oi} className="m-opt">
            <input type="radio" name={`a${i}`} value={oi} required />
            <span className="m-opt__dot" aria-hidden="true" />
            {isCode(o) ? <Code text={o} /> : <span className="m-opt__text">{mixed(o)}</span>}
          </label>))}
        </div>
      </li>))}
    </ol>

    {s?.error && <p className="m-note m-note--danger" role="alert"><Icon name="flag" size={18} /><span>{s.error}</span></p>}

    <div className="m-quizbar">
      <span className="m-fine">
        {left === 0
          ? 'جاوبت على كل الأسئلة، سلّم لما تكون جاهز'
          : <><span className="m-num">{answered}</span> من <span className="m-num">{questions.length}</span> اتجاوبوا، فاضل <span className="m-num">{left}</span></>}
      </span>
      <button className="m-btn m-btn--primary" disabled={pending}>
        <Icon name="target" size={17} />
        {pending ? 'بنصحح…' : 'سلّم الاختبار'}
      </button>
    </div>
  </form>)
}
