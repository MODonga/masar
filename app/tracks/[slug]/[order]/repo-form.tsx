'use client'
import { useActionState } from 'react'
import { saveRepo } from '../../../actions'
import { Button, Field, Input } from '@/app/ds'

export default function RepoForm({ phaseId, repoUrl, locked }: { phaseId: string; repoUrl: string; locked: boolean }) {
  const [s, a, pending] = useActionState(saveRepo, null as { error?: string; ok?: string } | null)
  const id = `repo-${phaseId}`
  return (<form action={a} className="m-stack" style={{ gap: 'var(--sp-3)' }}>
    <input type="hidden" name="phaseId" value={phaseId} />
    <Field id={id} label="لينك الـ repo" hint="بيتحفظ زي ما هو، مفيش فحص آلي">
      <Input id={id} name="repoUrl" type="url" defaultValue={repoUrl} placeholder="https://github.com/…"
        autoComplete="off" spellCheck={false} disabled={locked} />
    </Field>
    {s?.error && <p className="m-err" role="alert">{s.error}</p>}
    {s?.ok && <p className="m-note m-note--success" role="status">{s.ok}</p>}
    <Button type="submit" variant="secondary" disabled={pending || locked}>{pending ? 'بنحفظ…' : 'احفظ اللينك'}</Button>
  </form>)
}
