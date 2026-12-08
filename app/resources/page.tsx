import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'مصادر من الفيديوهات', description: 'مصادر و قوايم مراجعة متجمّعة من فيديوهات، كل واحدة بمصدرها و تاريخ التحقق منها.' }
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
export const dynamic = 'force-dynamic'
export default async function Resources() {
  await requireUser(); const rs = await db.resource.findMany({ orderBy: { trackSlug: 'asc' } })
  return (<><div className="page-head"><h1>مصادر من الفيديوهات</h1><p className="lede">اللي مكتوب عليه «لسه ما اتراجعش» مش مؤكد.</p></div>
    <div className="home-list">{rs.map(r => { const b = JSON.parse(r.body) as { points: string[]; note: string }; return (<section key={r.id} className="trk"><h2>{r.title}</h2>
      <p className="muted">{r.source} {r.verified ? '' : '(لسه ما اتراجعش)'}</p>{b.points.length > 0 && <ul>{b.points.map(x => <li key={x}>{x}</li>)}</ul>}{b.note && <p>{b.note}</p>}</section>) })}</div></>)
}
