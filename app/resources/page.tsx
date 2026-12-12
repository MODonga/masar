import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'مصادر من الفيديوهات', description: 'مصادر و قوايم مراجعة متجمّعة من فيديوهات، كل واحدة بمصدرها و تاريخ التحقق منها.' }
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { Icon } from '@/app/ds'
export const dynamic = 'force-dynamic'

type Body = { points: string[]; note: string }
const KIND_WORD: Record<string, string> = { 'video-tip': 'نصيحة من فيديو', checklist: 'قائمة مراجعة' }

// One source gets the page's card and the rest are rows that open: a list of six identical cards
// says nothing about which one is worth reading first.
export default async function Resources() {
  await requireUser()
  const rows = await db.resource.findMany({ orderBy: { trackSlug: 'asc' } })
  const items = rows.map(r => ({
    id: r.id, title: r.title, source: r.source, kind: r.kind, verified: r.verified,
    body: JSON.parse(r.body) as Body,
  }))
  const reviewed = items.filter(i => i.verified).length
  const [lead, ...rest] = items
  return (
    <div className="m-page m-stack">
      <div>
        <p className="m-eyebrow">مصادر</p>
        <h1 className="m-page-title">مصادر من الفيديوهات</h1>
        <p className="m-lede">نقاط و قوايم مراجعة متجمّعة من فيديوهات، كل واحدة بمصدرها. اللي مكتوب عليه «لسه ما اتراجعش» مش مؤكد.</p>
        <p className="m-counts"><span className="m-num">{items.length}</span> مصدر · <span className="m-num">{reviewed}</span> منهم اتراجع</p>
      </div>

      {lead && (
        <article className="m-card">
          <p className="m-eyebrow">{KIND_WORD[lead.kind] ?? 'مصدر'}{lead.verified ? '' : ' · لسه ما اتراجعش'}</p>
          <h2 className="m-card-title">{lead.title}</h2>
          <p className="m-fine"><bdi>{lead.source}</bdi></p>
          {lead.body.points.length > 0 && (
            <ul className="m-bullets m-mt-3">{lead.body.points.map(p => <li key={p}>{p}</li>)}</ul>
          )}
          {lead.body.note && <p className="m-muted m-mt-3">{lead.body.note}</p>}
        </article>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="src-rest" className="p-src">
          <div className="m-head">
            <h2 id="src-rest" className="m-m0">الباقي (<span className="m-num">{rest.length}</span>)</h2>
            <p className="m-fine">افتح أي واحد تشوف نقاطه.</p>
          </div>
          {rest.map(r => (
            <details key={r.id} className="m-fold">
              <summary>
                <span className="p-src__text">
                  <span className="p-src__title">{r.title}</span>
                  <span className="m-fine"><bdi>{r.source}</bdi>{r.verified ? '' : ' · لسه ما اتراجعش'}</span>
                </span>
                <span className="m-fold__chev"><Icon name="chevron" size={16} /></span>
              </summary>
              <div className="m-fold__body">
                {r.body.points.length > 0 && (
                  <ul className="m-bullets">{r.body.points.map(p => <li key={p}>{p}</li>)}</ul>
                )}
                {r.body.note && <p className="m-muted">{r.body.note}</p>}
              </div>
            </details>
          ))}
        </section>
      )}
    </div>
  )
}
