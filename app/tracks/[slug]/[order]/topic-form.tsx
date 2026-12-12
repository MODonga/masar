'use client'
import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toggleTopic } from '../../../actions'
import { Icon } from '@/app/ds/icons'

// The tick is a real submit button: it posts the state it wants (not a flip), so a double tap
// writes the same row twice and nothing is lost. The label is inside the form, so the control
// reads as one line to a screen reader.
export default function TopicForm({ phaseId, k, done, open, label }: { phaseId: string; k: string; done: boolean; open: boolean; label: string }) {
  const [s, a, pending] = useActionState(toggleTopic, null as { error?: string; ok?: string } | null)
  const router = useRouter()
  useEffect(() => {
    if (!s?.ok) return
    // Re-fetch this route so the tick that was just written is what the page renders.
    router.refresh()
  }, [s, router])
  return (<form action={a} className="m-topic__lead">
    <input type="hidden" name="phaseId" value={phaseId} />
    <input type="hidden" name="done" value={done ? '0' : '1'} />
    <input type="hidden" name="key" value={k} />
    <button type="submit" disabled={!open || pending} aria-pressed={done}
      className={`m-tickbtn${done ? ' m-tickbtn--on' : ''}`}
      aria-label={done ? `شيل علامة ${label}` : `علّم إنك خلصت ${label}`}>
      {done ? <Icon name="check" size={15} /> : null}
    </button>
    {s?.error && <span className="m-err" role="alert">{s.error}</span>}
  </form>)
}
