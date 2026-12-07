'use client'
import { useActionState } from 'react'
import { saveRepo } from '../../../actions'
export default function RepoForm({ phaseId, repoUrl, locked }: { phaseId: string; repoUrl: string; locked: boolean }) {
  const [s, a, pending] = useActionState(saveRepo, null as { error?: string; ok?: string } | null)
  return (<form action={a} className="stack"><input type="hidden" name="phaseId" value={phaseId} />
    <label>لينك الـ repo بتاع المشروع (بيتحفظ زي ما هو، مفيش فحص)<input name="repoUrl" type="url" defaultValue={repoUrl} placeholder="https://github.com/…" autoComplete="off" spellCheck={false} disabled={locked} /></label>
    {s?.error && <p className="err" role="alert">{s.error}</p>}{s?.ok && <p className="ok" role="status">{s.ok}</p>}
    <button className="btn quiet" disabled={pending || locked}>{pending ? 'بنحفظ…' : 'احفظ اللينك'}</button></form>)
}
