'use client'
import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toggleTopic } from '../../../actions'
export default function TopicForm({ phaseId, k, done, open, label }: { phaseId: string; k: string; done: boolean; open: boolean; label: string }) {
  const [s, a, pending] = useActionState(toggleTopic, null as { error?: string; ok?: string } | null)
  const router = useRouter()
  useEffect(() => {
    if (!s?.ok) return
    // Re-fetch this route so the tick that was just written is what the page renders.
    router.refresh()
  }, [s, router])
  return (<form action={a}>
    <input type="hidden" name="phaseId" value={phaseId} />
    <input type="hidden" name="done" value={done ? '0' : '1'} />
    <input type="hidden" name="key" value={k} />
    <button type="submit" disabled={!open || pending} aria-pressed={done}><span className="box" aria-hidden="true">{done ? '✔' : '◻'}</span> <bdi>{label}</bdi></button>
    {s?.error && <span className="err" role="alert"> {s.error}</span>}
  </form>)
}
