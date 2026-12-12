import Link from 'next/link'
import { db } from '@/lib/db'
import { mixed, duration } from '@/lib/bidi'
import { PASS_PERCENT, TEST_SIZE } from '@/lib/grading'
import { fieldMark } from '@/lib/field-mark'
import { Icon } from '@/app/ds'
import { Band } from './ui/Band'
import { Container } from './ui/Container'
import { ButtonLink } from './ui/Button'
import { SectionHeading } from './ui/SectionHeading'

// The front door for someone who has no account yet. Everything here is read from the same database
// the app runs on, so the numbers and the sample lesson are the real ones, never a copy written by
// hand. Nothing on this page needs a session: the app itself stays behind the login.
export const dynamic = 'force-dynamic'

export default async function Welcome() {
  const tracks = await db.track.findMany({
    where: { phases: { some: {} } },
    orderBy: { order: 'asc' },
    include: { phases: { select: { order: true } } },
  })
  const [phaseCount, lessonCount, sourceCount, questionCount] = await Promise.all([
    db.phase.count(),
    db.lesson.count({ where: { status: 'published' } }),
    db.source.count(),
    db.question.count(),
  ])
  const first = tracks[0]
  const lesson = first
    ? await db.lesson.findFirst({
        where: { trackSlug: first.slug, phaseOrder: 1, status: 'published', lang: 'php' },
        orderBy: { key: 'asc' },
      })
    : null
  const phase = first ? await db.phase.findFirst({ where: { trackId: first.id, order: 1 } }) : null
  const source = lesson?.sourceSlug ? await db.source.findFirst({ where: { slug: lesson.sourceSlug } }) : null
  const passCheck: string[] = lesson ? (JSON.parse(lesson.passCheck) as string[]) : []

  return (
    <div className="land">
      <section className="land-hero" aria-labelledby="land-title">
        <p className="m-eyebrow">منصة تعلّم برمجة بالعربي</p>
        <h1 id="land-title">مسار: خط واحد واضح من أول درس لحد أول شغل.</h1>
        <p className="lede">
          {tracks.length} مجال برمجة، كل مجال مقسّم محطات على خط واحد. كل محطة فيها مواضيع بمصادرها الرسمية، دروس
          بمثال اتشغّل فعلاً و ناتجه مسجّل، و اختبار بيتصحح على السيرفر. انت بتشوف انت فين على الخط، و المحطة اللي
          بعدها بتتفتح لما تعدي اللي قبلها.
        </p>
        <div className="land-actions">
          <ButtonLink href="/register" variant="primary">اعمل حساب و ابدأ</ButtonLink>
          <ButtonLink href="#tracks" variant="secondary">شوف المجالات الأول</ButtonLink>
        </div>
        <p className="land-note">كل اللي في الصفحة دي مفتوح من غير تسجيل. الحساب بيلزم بس عشان تعلّم على تقدمك و تدخل الاختبارات.</p>
      </section>

      <div className="land-facts" aria-label="أرقام المنصة">
        <div className="land-fact"><p className="n num">{tracks.length}</p><p className="k">مجال برمجة</p></div>
        <div className="land-fact"><p className="n num">{phaseCount}</p><p className="k">محطة على الخط</p></div>
        <div className="land-fact"><p className="n num">{lessonCount}</p><p className="k">درس بمخرج متشغّل</p></div>
        <div className="land-fact"><p className="n num">{sourceCount}</p><p className="k">مصدر رسمي مسجّل</p></div>
      </div>

      <section className="land-sec" aria-labelledby="land-what">
        <SectionHeading titleId="land-what" eyebrow="اللي بيفرق" title="المنصة دي بتقدم إيه" />
        <div className="land-feats">
          <article className="land-feat">
            <h3>مسار مرتّب مش فيديوهات مبعترة</h3>
            <p>كل مجال مقسّم محطات بترتيب، و المحطة بتفتح لما تجتز اللي قبلها. مش هتقف مش عارف تبدأ منين و لا هتتنقل بين مواضيع مالها علاقة.</p>
          </article>
          <article className="land-feat">
            <h3>دروس بمخرجات حقيقية</h3>
            <p>كل درس فيه مثال صغير، و الناتج المكتوب جنبه هو اللي طلع فعلاً من تشغيله. الدرس اللي مثاله مش بيشتغل مش بيتنشر.</p>
          </article>
          <article className="land-feat">
            <h3>مصادر رسمية بتاريخ</h3>
            <p>{sourceCount} مصدر، أغلبهم وثائق رسمية للغات و المعايير. كل موضوع جنبه لينك مصدره و تاريخ آخر تحقق منه، و مفيش درس من غير مصدر.</p>
          </article>
        </div>
      </section>

      <section className="land-sec" id="tracks" aria-labelledby="land-tracks">
        <SectionHeading
          titleId="land-tracks"
          eyebrow="المجالات"
          title={`${tracks.length} مجال تختار منهم`}
          action={<ButtonLink href="/register" variant="secondary">ابدأ بأي مجال</ButtonLink>}
        />
        <ul className="m-rows">
          {tracks.map(t => (
            <li key={t.id}>
              <div className="m-lrow">
                <span className="m-lrow__mark"><Icon name={fieldMark(t.slug)} size={20} /></span>
                <span className="m-lrow__main">
                  <span className="m-lrow__title"><bdi>{t.title}</bdi></span>
                  <span className="land-goal">{mixed(t.goal)}</span>
                  <span className="m-lrow__meta"><span className="m-num">{t.phases.length}</span> محطة · المدة {duration(t.duration)}</span>
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="land-note">الدروس و الاختبارات بتفتح بعد التسجيل. المدد دي تقديرات من المنهج الأصلي، ومش مؤكدة.</p>
      </section>

      {lesson && (
        <section className="land-sec" aria-labelledby="land-lesson">
          <SectionHeading
            titleId="land-lesson"
            eyebrow="مثال حقيقي"
            title="درس من جوه المنصة، زي ما هو"
          />
          <article className="land-lesson">
            <p className="muted">
              {first?.title} / المحطة {phase?.order}: {phase?.title}
            </p>
            <h3>{lesson.topic}</h3>
            <p className="exp">{lesson.explanation}</p>
            <p className="lbl">المثال (PHP):</p>
            <pre className="code"><code>{lesson.code}</code></pre>
            <p className="lbl">المتوقع من التشغيل (شغّلناه فعلاً):</p>
            <pre className="out">{lesson.expected}</pre>
            <p className="lbl">تعرف إنك فهمت لما:</p>
            <ul className="pass">{passCheck.map((x, i) => <li key={i}>{x}</li>)}</ul>
            {source && (
              <a className="src" href={source.humanUrl || source.url} target="_blank" rel="noopener noreferrer">
                <span className="muted">المصدر الرسمي:</span> <bdi>{source.name}</bdi>{' '}
                <bdi className="src-date">{source.checkedAt.toISOString().slice(0, 10)}</bdi>
              </a>
            )}
            <p className="fineprint">ده أول درس في أول محطة. بعد التسجيل بيتفتحلك باقي دروس المحطة و اختبارها.</p>
          </article>
        </section>
      )}

      <section className="land-sec" aria-labelledby="land-how">
        <SectionHeading titleId="land-how" eyebrow="الطريقة" title="إزاي التقدم شغال" />
        <ol className="land-steps">
          <li className="land-step">
            <span className="no num" aria-hidden="true">1</span>
            <div><h3>اختار مجال</h3><p>{tracks.length} مجال، من الـ Backend للـ Mobile و الـ DevOps. بتختار واحد، و بتشوف محطاته على خط واحد.</p></div>
          </li>
          <li className="land-step">
            <span className="no num" aria-hidden="true">2</span>
            <div><h3>اقرا و علّم على اللي خلصته</h3><p>كل موضوع جنبه مصدره الرسمي و درسه، و انت بتعلّم على اللي خلصته عشان تعرف انت فين.</p></div>
          </li>
          <li className="land-step">
            <span className="no num" aria-hidden="true">3</span>
            <div><h3>اختبر المحطة</h3><p>{Math.min(TEST_SIZE, questionCount)} سؤال من بنك أسئلة المحطة، التصحيح على السيرفر، و لازم {PASS_PERCENT}% عشان تعدي. مفيش مؤقت.</p></div>
          </li>
          <li className="land-step">
            <span className="no num" aria-hidden="true">4</span>
            <div><h3>المحطة اللي بعدها بتفتح</h3><p>الخط بيتحرك معاك، و نسبة إتمام المجال بتتحسب من المحطات اللي عديتها.</p></div>
          </li>
        </ol>
      </section>

      <Band tone="dark" className="land-band">
        <Container>
          <h2>جاهز تبدأ؟</h2>
          <p>اعمل حساب في دقيقة، اختار مجال، و ابدأ من أول محطة. تقدمك بيتحفظ معاك على كل الأجهزة.</p>
          <div className="land-actions">
            <ButtonLink href="/register" className="ui-btn--light">اعمل حساب</ButtonLink>
            <ButtonLink href="/login" variant="secondary">عندك حساب؟ ادخل</ButtonLink>
          </div>
        </Container>
      </Band>
    </div>
  )
}
