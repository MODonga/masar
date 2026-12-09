import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'محطة — المواضيع و الدروس', description: 'مواضيع المحطة بمصادرها، دروس بمخرجات متشغّلة فعلاً، و قائمة تعلّم بيتابعها المتعلم.' }
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState, topicTicks } from '@/lib/progress'
import { PASS_PERCENT, TEST_SIZE, passed } from '@/lib/grading'
import { mixed } from '@/lib/bidi'
import RepoForm from './repo-form'
import TopicForm from './topic-form'
export const dynamic = 'force-dynamic'
type Item = { name: string; source: string | null; sourceNote?: string }
type Group = { title: string; items: Item[] }
export default async function PhasePage({ params, searchParams }: { params: Promise<{ slug: string; order: string }>; searchParams: Promise<{ err?: string }> }) {
  const { slug, order } = await params; const { err } = await searchParams; const u = await requireUser()
  const t = await db.track.findUnique({ where: { slug } }); if (!t) notFound()
  const p = await db.phase.findUnique({ where: { trackId_order: { trackId: t.id, order: Number(order) } } }); if (!p) notFound()
  const phaseCount = await db.phase.count({ where: { trackId: t.id } })
  const st = await trackState(db, u.id, t.id); const open = st.open.includes(p.order)
  const bestScore = st.best.get(p.id) ?? null
  const qCount = await db.question.count({ where: { phaseKey: `${slug}/${p.order}` } })
  const enrolled = !!(await db.enrollment.findUnique({ where: { userId_trackId: { userId: u.id, trackId: t.id } } }))
  const row = await db.phaseProgress.findUnique({ where: { userId_phaseId: { userId: u.id, phaseId: p.id } } })
  const done = new Set<string>(await topicTicks(db, u.id, p.id)); const groups: Group[] = JSON.parse(p.topics)
  const all = groups.flatMap((g, gi) => g.items.map((_, ii) => `${gi}:${ii}`))
  const slugs = [...new Set(groups.flatMap(g => g.items.map(i => i.source).filter((x): x is string => !!x)))]
  const srcRows = slugs.length ? await db.source.findMany({ where: { slug: { in: slugs } } }) : []
  const src = new Map(srcRows.map(s => [s.slug, s]))
  const lessonRows = await db.lesson.findMany({ where: { trackSlug: slug, phaseOrder: p.order } })
  const lessons = new Map(lessonRows.map(l => [l.key.split('/').slice(2).join(':'), l]))
  // The first lesson opens by default. A closed card whose label was only a duration read as an empty
  // box, so the page now shows one lesson open and the rest closed, and every card says what it is.
  const firstLessonKey = groups.flatMap((g, gi) => g.items.map((_, ii) => `${gi}:${ii}`)).find(k => lessons.has(k)) ?? ''
  const items = groups.flatMap(g => g.items)
  const withSource = items.filter(i => i.source && src.has(i.source)).length
  const doneCount = all.filter(k => done.has(k)).length
  const totalMinutes = lessonRows.reduce((n, l) => n + l.estMinutes, 0)
  // A topic with no lesson yet is a real state of this page: the topic and its source are here, the
  // lesson body is not. Say so, so a reader who came for the lesson is not left guessing.
  const noLesson = groups.reduce((n, g, gi) => n + g.items.filter((_, ii) => !lessons.has(`${gi}:${ii}`)).length, 0)
  // A draft lesson is written and ran on the author's machine, but the platform has not re-executed it.
  // Say how many of those this phase has, in the same plain voice as the missing-lesson count.
  const draftLessons = [...lessons.values()].filter(l => l.status !== 'published').length
  // The rail card must tell the same story as the body: a phase full of topics with draft lessons is
  // not an empty phase, and "0 من 13" on its own reads as if nothing existed.
  const verifiedLessons = [...lessons.values()].filter(l => l.status === 'published').length
  return (<div className="lesson-layout"><div className="lesson-main">
    <p className="muted"><Link href={`/tracks/${slug}`}>{t.title}</Link> / المحطة {p.order}{p.month && ` / ${p.month}`}</p>
    <h1>{p.title}</h1>
    {!enrolled && <p className="flag" role="status">انت لسه مسجلتش في المجال ده. المحتوى بيتقرا عادي، بس التقدم و الاختبار بيتحسبوا بعد ما تسجّل. <Link href={`/tracks/${slug}`}>سجّل من صفحة المجال</Link></p>}
    {!open && <p className="err" role="status">المحطة دي مقفولة. المحتوى و الاختبار بيفتحوا لما تجتز المحطة اللي قبلها.</p>}
    {err && <p className="err" role="alert">{err === 'locked' ? 'المحطة دي لسه مقفولة' : err === 'enroll' ? 'سجّل في المجال الأول' : err === 'topic' ? 'الموضوع ده مش موجود في المحطة' : err === 'limit' ? 'محاولات كتير، استنى شوية' : 'حصل خطأ، جرّب تاني'}</p>}
    {p.intro && <p>{mixed(p.intro)}</p>}
    {!open ? null : groups.length > 0 ? (<div className="topics-panel">
      <p className="muted num">المواضيع: {items.length}{withSource === items.length ? '، كلهم جنبهم لينك مصدر رسمي اتأكدنا منه.' : `، ${withSource} منهم جنبهم لينك مصدر رسمي اتأكدنا منه، و ${items.length - withSource} من غير مصدر رسمي.`}</p>
      {noLesson > 0 && <p className="muted num">{noLesson} من {items.length} موضوع في المحطة دي لسه من غير درس. الدرس بيتنشر لما يتجرب على محرك حقيقي، و مش بنكتب شرح من غير مصدر رسمي.</p>}
      {draftLessons > 0 && <p className="muted num">{draftLessons} درس في المحطة دي لسه مسودة: اتنفذ على جهاز المؤلف و اتسجل ناتجه، بس المنصة لسه ما أعادتش تنفيذه، فمش بنحسبه متحقق.</p>}
      {groups.map((g, gi) => (<section key={gi} aria-label={g.title}>{g.title !== p.title && <h2>{g.title}</h2>}<ul className="topics">{g.items.map((it, ii) => { const key = `${gi}:${ii}`; const d = done.has(key); const s = it.source ? src.get(it.source) : undefined
        return (<li key={key} className={d ? 'done' : ''}>
          <TopicForm phaseId={p.id} k={key} done={d} open={open} label={it.name} />
          {s ? <a className="src" href={s.humanUrl || s.url} target="_blank" rel="noopener noreferrer" title={`آخر تحقق: ${s.checkedAt.toISOString().slice(0, 10)}`}>
              <span className="muted">{s.kind === "official-docs" || s.kind === "official-standard" ? "المصدر الرسمي:" : s.kind === "university-course" ? "مصدر جامعي:" : s.kind === "industry-practice" ? "مصدر ممارسة صناعية (مش معيار رسمي):" : "مصدر موثوق:"}</span> <bdi>{s.name}</bdi> <bdi className="src-date">{s.checkedAt.toISOString().slice(0, 10)}</bdi></a>
             : <span className="src">{it.sourceNote ?? 'مفيش مصدر رسمي'}</span>}
          {(() => { const l = lessons.get(key); if (!l) return null; const pc: string[] = JSON.parse(l.passCheck)
            return (<details className="lesson" open={key === firstLessonKey}><summary>
                <span className="lt">{l.topic}</span><span className="ld">({l.estMinutes} دقيقة)</span>
                <span className="chev" aria-hidden="true" />{l.status === 'draft' && <span className="draftnote"> اتنفذت على جهاز المؤلف، مش متحقق تلقائيًا</span>}</summary>
              {l.lang === 'reading' ? (<>
                <p className="lbl">قراءة <span className="muted">(درس قراءة: مفيش كود بيتشغل، و المصدر اللي فوق هو الدليل)</span></p>
                {JSON.parse(l.sections).map((sec: { heading: string; body: string; quotes: string[] }, si: number) => (
                  <div className="readsec" key={si}>
                    <p className="lbl">{sec.heading}</p>
                    <p className="exp">{sec.body}</p>
                    {sec.quotes.map((q, qi) => <blockquote className="quote" key={qi} dir="ltr">{q}</blockquote>)}
                  </div>
                ))}
              </>) : (<>
              <p className="exp">{l.explanation}</p>
              <p className="lbl">المثال{l.lang === "sql" ? " (SQL)" : l.lang === "js" ? " (JavaScript)" : l.lang === "ts" ? " (TypeScript)" : l.lang === "python" ? " (Python)" : l.lang === "bash" ? " (Bash)" : l.lang === "react" ? " (React)" : l.lang === "csharp" ? " (C#)" : l.lang === "redis" ? " (Redis CLI)" : l.lang === "mongo" ? " (MongoDB Shell)" : " (PHP)"}:</p><pre className="code"><code>{l.code}</code></pre>
              <p className="lbl">المتوقع من التشغيل (شغّلناه فعلاً):</p><pre className="out">{l.expected}</pre>
              </>)}
              <p className="lbl">التمرين:</p><p className="exp">{l.exercise}</p>
              <p className="lbl">تعرف إنك فهمت لما:</p><ul className="pass">{pc.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </details>) })()}
        </li>) })}</ul></section>))}
      <p className="muted num">خلصت {doneCount} من {all.length} موضوع</p></div>)
      : <p className="flag" role="note"><b>المرحلة دي من غير بنود مواضيع.</b> المنهج الأصلي كتب عنوانها بس، فمفيش شرح و لا تمارين جواها في المنصة. اللي موجود تحت: المشروع و معيار الإتقان، و تقدر تسجل درجاتك.</p>}
    {p.project && <section><h2>المشروع</h2><p>{mixed(p.project)}</p></section>}
    {p.criteria ? <div className="cur-box"><b>معيار الاجتياز:</b> {mixed(p.criteria)}</div> : null}
    {(!p.project || !p.criteria) && <p className="muted">{!p.project ? 'المنهج الأصلي مافيهوش مشروع محدد للمرحلة دي' : ''}{!p.project && !p.criteria ? '، و' : ''}{!p.criteria ? 'مافيهوش معيار اجتياز مكتوب' : ''}.</p>}
    <section><h2>الاختبار و اللينك</h2>
      <p className="muted num">التقييم على الاختبار بس. الاختبار {TEST_SIZE} سؤال بيتسحبوا من بنك أسئلة المحطة، و لازم تجيب {PASS_PERCENT}% عشان تعدي، و مفيش وقت محدد. المشروع بتسجل لينكه كدليل، و مفيش تقييم آلي ليه.</p>
      <p className="num"><b>أعلى نتيجة:</b> {bestScore == null ? 'مفيش محاولة لسه' : `${bestScore}%`} {passed(bestScore) ? '(اجتزت المحطة)' : ''}</p>
      {qCount > 0
        ? <p><Link className="btn" href={`/tracks/${slug}/${p.order}/test`}>{bestScore == null ? 'ابدأ الاختبار' : 'أعد الاختبار'}</Link> <span className="muted">بنك المحطة {qCount} سؤال، و الاختبار بيسحب {Math.min(TEST_SIZE, qCount)} منهم</span></p>
        : <p className="flag" role="note">أسئلة المحطة دي لسه بتتكتب.</p>}
      <RepoForm phaseId={p.id} repoUrl={row?.repoUrl ?? ''} locked={!open} /></section>
    </div>
    <aside className="rail" aria-label="ملخص المحطة">
      <div className="rail-head">
        <p className="eyebrow">المحطة {p.order} من {phaseCount}</p>
        {open ? <span className="pill pill--accent">مفتوحة</span> : <span className="pill pill--quiet">مقفولة</span>}
      </div>
      {all.length > 0 && (<>
        <p className="big">{doneCount}<small> متحقق من {all.length} موضوع</small></p>
        <progress className="bar" value={doneCount} max={all.length} aria-label={`${doneCount} متحقق من ${all.length} موضوع`} />
        <p className="stat"><span>دروس متحققة</span><b>{verifiedLessons}</b></p>
        {draftLessons > 0 && <p className="stat"><span>دروس مسودة</span><b>{draftLessons}</b></p>}
        {noLesson > 0 && <p className="stat"><span>مواضيع من غير درس</span><b>{noLesson}</b></p>}
      </>)}
      <hr />
      <p className="stat"><span>أحسن محاولة</span><b>{bestScore == null ? 'مفيش محاولة' : `${bestScore}%`}</b></p>
      <p className="stat"><span>أسئلة في البنك</span><b>{qCount}</b></p>
      {totalMinutes > 0 && <p className="stat"><span>مدة الدروس</span><b>{totalMinutes} دقيقة</b></p>}
      <hr />
      <div className="rail-cta">
        {qCount > 0 ? <Link className="btn" href={`/tracks/${slug}/${p.order}/test`}>{bestScore == null ? 'ابدأ الاختبار' : 'أعد الاختبار'}</Link> : null}
        {!enrolled && <Link className="btn quiet" href={`/tracks/${slug}`}>سجّل في المجال</Link>}
      </div>
    </aside>
  </div>)
}
