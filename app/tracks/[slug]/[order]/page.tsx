import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'محطة — المواضيع و الدروس', description: 'مواضيع المحطة بمصادرها، دروس بمخرجات متشغّلة فعلاً، و شروط اجتياز المحطة.' }
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState, topicTicks } from '@/lib/progress'
import { PASS_PERCENT, TEST_SIZE, passed } from '@/lib/grading'
import { mixed } from '@/lib/bidi'
import { ButtonLink, Card, CardHead, Badge, Ring, Bar, Icon, StateBadge } from '@/app/ds'
import type { StationState } from '@/app/ds'
import RepoForm from './repo-form'
import TopicForm from './topic-form'
export const dynamic = 'force-dynamic'
type Item = { name: string; source: string | null; sourceNote?: string }
type Group = { title: string; items: Item[] }

const KIND_LABEL: Record<string, string> = {
  'official-docs': 'المصدر الرسمي',
  'official-standard': 'المعيار الرسمي',
  'university-course': 'مصدر جامعي',
  'industry-practice': 'ممارسة صناعية',
}

export default async function PhasePage({ params, searchParams }: { params: Promise<{ slug: string; order: string }>; searchParams: Promise<{ err?: string }> }) {
  const { slug, order } = await params
  const { err } = await searchParams
  const u = await requireUser()
  const t = await db.track.findUnique({ where: { slug } }); if (!t) notFound()
  const p = await db.phase.findUnique({ where: { trackId_order: { trackId: t.id, order: Number(order) } } }); if (!p) notFound()
  const phaseCount = await db.phase.count({ where: { trackId: t.id } })
  const st = await trackState(db, u.id, t.id)
  const open = st.open.includes(p.order)
  const bestScore = st.best.get(p.id) ?? null
  const qCount = await db.question.count({ where: { phaseKey: `${slug}/${p.order}` } })
  const enrolled = !!(await db.enrollment.findUnique({ where: { userId_trackId: { userId: u.id, trackId: t.id } } }))
  const row = await db.phaseProgress.findUnique({ where: { userId_phaseId: { userId: u.id, phaseId: p.id } } })
  const done = new Set<string>(await topicTicks(db, u.id, p.id))
  const groups: Group[] = JSON.parse(p.topics)
  const all = groups.flatMap((g, gi) => g.items.map((_, ii) => `${gi}:${ii}`))
  const slugs = [...new Set(groups.flatMap(g => g.items.map(i => i.source).filter((x): x is string => !!x)))]
  const srcRows = slugs.length ? await db.source.findMany({ where: { slug: { in: slugs } } }) : []
  const src = new Map(srcRows.map(s => [s.slug, s]))
  const lessonRows = await db.lesson.findMany({ where: { trackSlug: slug, phaseOrder: p.order } })
  const lessons = new Map(lessonRows.map(l => [l.key.split('/').slice(2).join(':'), l]))
  // The first lesson opens by default. A closed card whose label was only a duration read as an empty
  // box, so the page shows one lesson open and the rest closed, and every card says what it is.
  const firstLessonKey = all.find(k => lessons.has(k)) ?? ''
  const items = groups.flatMap(g => g.items)
  const withSource = items.filter(i => i.source && src.has(i.source)).length
  const doneCount = all.filter(k => done.has(k)).length
  const totalMinutes = lessonRows.reduce((n, l) => n + l.estMinutes, 0)
  // A topic with no lesson yet is a real state of this page: the topic and its source are here, the
  // lesson body is not. Say so, so a reader who came for the lesson is not left guessing.
  const noLesson = groups.reduce((n, g, gi) => n + g.items.filter((_, ii) => !lessons.has(`${gi}:${ii}`)).length, 0)
  // A draft lesson ran on the author's machine, but the platform has not re-executed it. Say how many
  // of those this phase has, in the same plain voice as the missing-lesson count.
  const draftLessons = [...lessons.values()].filter(l => l.status !== 'published').length
  const verifiedLessons = [...lessons.values()].filter(l => l.status === 'published').length
  const state: StationState = !open ? 'locked'
    : passed(bestScore) ? 'completed'
      : bestScore != null ? 'failed'
        : st.current === p.order ? 'current' : 'open'
  const pctTopics = all.length ? Math.round((doneCount / all.length) * 100) : 0
  const errText = err === 'locked' ? 'المحطة دي لسه مقفولة' : err === 'enroll' ? 'سجّل في المجال الأول'
    : err === 'topic' ? 'الموضوع ده مش موجود في المحطة' : err === 'limit' ? 'محاولات كتير، استنى شوية'
      : err ? 'حصل خطأ، جرّب تاني' : ''

  return (<div className="m-page m-stack" data-track={slug}>
    <nav className="m-fine" aria-label="مسار التنقل">
      <Link href={`/tracks/${slug}`}>{t.title}</Link> / المحطة <span className="m-num">{p.order}</span>
    </nav>

    <div className="m-spread">
      <div>
        <p className="m-eyebrow">المحطة <span className="m-num">{p.order}</span> من <span className="m-num">{phaseCount}</span>{p.month && ` · ${p.month}`}</p>
        <h1 style={{ margin: '4px 0 8px' }}><bdi>{p.title}</bdi></h1>
        {p.intro && <p className="m-lede">{mixed(p.intro)}</p>}
      </div>
      <div className="m-row"><StateBadge state={state} />{bestScore != null && <Badge tone="neutral">أحسن محاولة <span className="m-num">{bestScore}%</span></Badge>}</div>
    </div>

    {!enrolled && <div className="m-note m-note--info">
      <Icon name="flag" size={18} />
      <span>انت لسه مسجلتش في المجال ده. المحتوى بيتقرا عادي، بس التقدم و الاختبار بيتحسبوا بعد ما تسجّل. <Link href={`/tracks/${slug}`}>سجّل من صفحة المجال</Link></span>
    </div>}
    {!open && <div className="m-note m-note--warn">
      <Icon name="lock" size={18} />
      <span>المحطة دي مقفولة. المحتوى و الاختبار بيفتحوا لما تجتز المحطة اللي قبلها.</span>
    </div>}
    {errText && <p className="m-note m-note--danger" role="alert">{errText}</p>}

    <div className="m-split">
      <div className="m-stack">
        {groups.length > 0 ? (<Card>
          <CardHead title="مواضيع المحطة" hint={`${items.length} موضوع، ${withSource} منهم بمصدر رسمي متأكد منه`} action={<Badge tone="primary"><span className="m-num">{doneCount}/{all.length}</span> خلصتهم</Badge>} />
          {noLesson > 0 && <p className="m-fine" style={{ marginBlockEnd: 'var(--sp-2)' }}>
            <span className="m-num">{noLesson}</span> من <span className="m-num">{items.length}</span> موضوع لسه من غير درس. الدرس بيتنشر لما يتجرب على محرك حقيقي، و مش بنكتب شرح من غير مصدر رسمي.
          </p>}
          {draftLessons > 0 && <p className="m-fine" style={{ marginBlockEnd: 'var(--sp-2)' }}>
            <span className="m-num">{draftLessons}</span> درس لسه مسودة: اتنفذ على جهاز المؤلف و اتسجل ناتجه، بس المنصة لسه ما أعادتش تنفيذه.
          </p>}
          {groups.map((g, gi) => (<section key={gi} aria-label={g.title} style={{ marginBlockStart: 'var(--sp-4)' }}>
            {g.title !== p.title && <h3 style={{ marginBlockEnd: 'var(--sp-2)' }}>{g.title}</h3>}
            <ul className="m-list" style={{ borderBlockStart: '1px solid var(--line)' }}>
              {g.items.map((it, ii) => {
                const key = `${gi}:${ii}`
                const d = done.has(key)
                const s = it.source ? src.get(it.source) : undefined
                const l = lessons.get(key)
                const pc: string[] = l ? JSON.parse(l.passCheck) : []
                return (<li key={key} className={`m-topic${d ? ' m-topic--done' : ''}`}>
                  <TopicForm phaseId={p.id} k={key} done={d} open={open} label={it.name} />
                  <div className="m-topic__main">
                    <p className="m-topic__name"><bdi>{it.name}</bdi></p>
                    {s ? <a className="m-src" href={s.humanUrl || s.url} target="_blank" rel="noopener noreferrer" title={`آخر تحقق: ${s.checkedAt.toISOString().slice(0, 10)}`}>
                        <Icon name="external" size={12} />
                        <span>{KIND_LABEL[s.kind] ?? 'مصدر موثوق'}:</span> <bdi>{s.name}</bdi>
                        <bdi className="m-fine m-num">{s.checkedAt.toISOString().slice(0, 10)}</bdi>
                    </a> : <span className="m-src">{it.sourceNote ?? 'مفيش مصدر رسمي'}</span>}
                  {l && <details className="m-fold" open={key === firstLessonKey}>
                    <summary>
                      <span>{l.topic}</span>
                      <span className="m-fine m-num">({l.estMinutes} دقيقة)</span>
                      {l.status === 'draft' && <Badge tone="reward">مسودة</Badge>}
                      <span style={{ marginInlineStart: 'auto', color: 'var(--text-3)', transform: 'rotate(-90deg)', display: 'inline-flex' }}><Icon name="chevron" size={16} /></span>
                    </summary>
                    <div className="m-fold__body">
                      {l.lang === 'reading' ? (<>
                        <p className="m-fine">درس قراءة: مفيش كود بيتشغل، و المصدر اللي فوق هو الدليل.</p>
                        {JSON.parse(l.sections).map((sec: { heading: string; body: string; quotes: string[] }, si: number) => (
                          <div key={si}>
                            <p className="m-label">{sec.heading}</p>
                            <p className="m-muted">{sec.body}</p>
                            {sec.quotes.map((q, qi) => <blockquote key={qi} dir="ltr" className="m-out">{q}</blockquote>)}
                          </div>
                        ))}
                      </>) : (<>
                        <p className="m-muted">{l.explanation}</p>
                        <p className="m-eyebrow">المثال</p>
                        <pre className="m-code"><code>{l.code}</code></pre>
                        <p className="m-eyebrow">المتوقع من التشغيل (شغّلناه فعلاً)</p>
                        <pre className="m-out">{l.expected}</pre>
                      </>)}
                      <p className="m-eyebrow">التمرين</p>
                      <p className="m-muted">{l.exercise}</p>
                      <p className="m-eyebrow">تعرف إنك فهمت لما</p>
                      <ul className="m-muted" style={{ margin: 0, paddingInlineStart: '1.1em' }}>{pc.map((x, i) => <li key={i} style={{ marginBlock: 2 }}>{x}</li>)}</ul>
                    </div>
                  </details>}
                  </div>
                </li>)
              })}
            </ul>
          </section>))}
        </Card>) : (<Card>
          <CardHead title="المحطة دي من غير بنود مواضيع" />
          <p className="m-muted">المنهج الأصلي كتب عنوانها بس، فمفيش شرح و لا تمارين جواها في المنصة. اللي موجود: المشروع و معيار الإتقان، و تقدر تسجل درجاتك.</p>
        </Card>)}

        {p.project && <Card>
          <CardHead title="مشروع المحطة" />
          <p className="m-muted">{mixed(p.project)}</p>
        </Card>}

        {p.criteria && <div className="m-note m-note--success">
          <Icon name="check" size={18} />
          <span><b>معيار الاجتياز:</b> {mixed(p.criteria)}</span>
        </div>}
      </div>

      <aside className="m-stack">
        <Card>
          <CardHead title="ملخص المحطة" hint={`المحطة ${p.order} من ${phaseCount}`} />
          <div className="m-spread" style={{ marginBlockEnd: 'var(--sp-3)' }}>
            <div>
              <p className="m-eyebrow">مواضيع خلصتها</p>
              <p style={{ fontFamily: 'var(--font-ar)', fontSize: 24, fontWeight: 700, margin: 0 }}>
                <span className="m-num">{doneCount}</span> من <span className="m-num">{all.length}</span>
              </p>
            </div>
            <Ring percent={pctTopics} size={72} />
          </div>
          <Bar percent={pctTopics} />
          <div className="m-stack" style={{ gap: 'var(--sp-2)', marginBlockStart: 'var(--sp-4)' }}>
            <p className="m-muted">دروس متحققة: <b className="m-num">{verifiedLessons}</b></p>
            {draftLessons > 0 && <p className="m-muted">دروس مسودة: <b className="m-num">{draftLessons}</b></p>}
            {noLesson > 0 && <p className="m-muted">مواضيع من غير درس: <b className="m-num">{noLesson}</b></p>}
            <p className="m-muted">أسئلة في بنك المحطة: <b className="m-num">{qCount}</b></p>
            {totalMinutes > 0 && <p className="m-muted">مدة الدروس: <b className="m-num">{totalMinutes}</b> دقيقة</p>}
            <p className="m-muted">أحسن محاولة: <b className="m-num">{bestScore == null ? 'مفيش' : `${bestScore}%`}</b></p>
          </div>
          <div className="m-stack" style={{ gap: 'var(--sp-2)', marginBlockStart: 'var(--sp-4)' }}>
            {qCount > 0 && open && <ButtonLink variant="primary" block href={`/tracks/${slug}/${p.order}/test`} icon={<Icon name="flag" size={17} />}>
              {bestScore == null ? 'ابدأ اختبار المحطة' : 'أعد الاختبار'}
            </ButtonLink>}
            {!open && <span className="m-btn m-btn--disabled">الاختبار بيفتح بعد المحطة السابقة</span>}
            {!enrolled && <ButtonLink variant="secondary" block href={`/tracks/${slug}`}>سجّل في المجال</ButtonLink>}
          </div>
          <p className="m-fine" style={{ marginBlockStart: 'var(--sp-3)' }}>
            الاختبار <span className="m-num">{TEST_SIZE}</span> سؤال بيتسحبوا من بنك المحطة، لازم <span className="m-num">{PASS_PERCENT}%</span> عشان تعدي، و مفيش وقت محدد.
          </p>
        </Card>

        <Card>
          <CardHead title="لينك المشروع" hint="بيتحفظ زي ما هو، مفيش فحص آلي" />
          <RepoForm phaseId={p.id} repoUrl={row?.repoUrl ?? ''} locked={!open} />
        </Card>
      </aside>
    </div>
  </div>)
}
