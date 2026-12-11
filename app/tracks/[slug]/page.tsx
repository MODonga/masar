import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'مسار التعلّم — المحطات', description: 'محطات المسار بالترتيب، اللي اتفتح و اللي لسه مقفول، و معيار الاجتياز بتاع كل محطة.' }
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { mixed } from '@/lib/bidi'
import { enroll } from '../../actions'
export const dynamic = 'force-dynamic'
export default async function TrackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const u = await requireUser()
  const t = await db.track.findUnique({ where: { slug }, include: { phases: { orderBy: { order: 'asc' } } } }); if (!t) notFound()
  const enrolled = await db.enrollment.findUnique({ where: { userId_trackId: { userId: u.id, trackId: t.id } } })
  const st = await trackState(db, u.id, t.id)
  const detailed = t.phases.some(p => p.topics !== '[]')
  const tools: string[] = JSON.parse(t.tools); const projects: string[] = JSON.parse(t.projects)
  // The field's Latin name is the label above the line, not part of it: a heading that starts with
  // "Backend Engineering:" and continues in Arabic breaks in the middle of a sentence under bidi.
  return (<><div className="page-head">
    <p className="eyebrow"><bdi>{t.title}</bdi></p>
    <h1>{enrolled ? `انت عند المحطة ${st.current} من ${t.phases.length}` : `${t.phases.length} محطة على الخط`}</h1>
    <p className="lede">المحطة اللي بعدها بتتفتح لما تعدي معيار الاجتياز.</p>
    <p className="meta-pills"><span className="pill num">{t.phases.length} محطة</span><span className="pill pill--quiet num">المدة: {t.duration} (تقدير)</span></p></div>
    {!detailed && <p className="flag" role="note"><b>المجال ده عناوين مراحل بس.</b> المنهج الأصلي كتب عنوان كل مرحلة و مشاريعه و معيار الإتقان، بس مفيش بنود مواضيع و لا شرح جواه. اللي هتعمله هنا: تتعلم من برة و تسجل تقدمك و درجاتك.</p>}
    {!enrolled && <form action={enroll}><input type="hidden" name="slug" value={t.slug} /><button className="btn">ابدأ المجال ده</button></form>}
    <div className="route-wrap">
    <ol className="route" aria-label="محطات المجال">{t.phases.map(p => { const done = st.passedOrders.includes(p.order), open = st.open.includes(p.order), cur = enrolled && p.order === st.current
      const hasTopics = p.topics !== '[]'
      // The state is its own column, not a word glued to the end of the station title: a Latin title
      // followed by an Arabic state on the same line reads in the wrong order under bidi.
      const state = [done ? 'اجتزتها' : '', !open ? 'مقفولة' : '', cur ? 'انت هنا' : '', hasTopics ? '' : 'عنوان بس'].filter(Boolean).join(' · ')
      return (<li key={p.id} className={`st ${done ? 'done' : ''} ${cur ? 'cur' : ''} ${!open ? 'lock' : ''}`} aria-current={cur ? 'step' : undefined}>
        {open ? <Link className="st-link" href={`/tracks/${slug}/${p.order}`}><bdi className="n">{p.order}.</bdi> <bdi>{p.title}</bdi></Link> : <span className="st-link"><bdi className="n">{p.order}.</bdi> <bdi>{p.title}</bdi></span>}
        {state && <span className="st-state">{state}</span>}</li>) })}</ol>
    <div className="side"><p><b>الهدف:</b> {mixed(t.goal)}</p>{!!tools.length && <p><b>الأدوات:</b> {tools.join('، ')}</p>}{!!projects.length && <><b>المشاريع:</b><ul>{projects.map(p => <li key={p}>{p}</li>)}</ul></>}{t.mastery && <p><b>معيار الإتقان:</b> {mixed(t.mastery)}</p>}</div>
    </div></>)
}
