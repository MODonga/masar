import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'المجالات المتاحة', description: '11 مجال تعلّم، كل مجال رحلة بمحطاتها و مصادرها الرسمية، و اختبار لكل محطة.' }
import { db } from '@/lib/db'
import { requireUser } from '@/lib/session'
import { trackState } from '@/lib/progress'
import { mixed } from '@/lib/bidi'
import { Badge, Bar, Icon, type IconName } from '@/app/ds'
export const dynamic = 'force-dynamic'

// Each field keeps its own colour and its own mark, so the grid reads as eleven different journeys
// rather than one card repeated eleven times. The colour comes from --track-<slug> in tokens.css.
const MARK: Record<string, IconName> = {
  backend: 'code',
  web: 'layout',
  'ui-design': 'palette',
  pentesting: 'shield',
  mobile: 'phone',
  devops: 'server',
  'data-engineering': 'database',
  'qa-automation': 'bug',
  desktop: 'monitor',
  'game-dev': 'gamepad',
  odoo: 'boxes',
}

export default async function Tracks() {
  const u = await requireUser()
  const tracks = await db.track.findMany({ where: { phases: { some: {} } }, orderBy: { order: 'asc' }, include: { phases: { select: { topics: true, order: true } } } })
  const enrollments = await db.enrollment.findMany({ where: { userId: u.id } })
  const mine = new Map(enrollments.map(e => [e.trackId, e]))
  const states = new Map(await Promise.all(enrollments.map(async e => [e.trackId, await trackState(db, u.id, e.trackId)] as const)))
  const joinedCount = enrollments.length
  const stations = tracks.reduce((n, t) => n + t.phases.length, 0)

  return (<div className="m-page m-stack">
    <div className="m-spread">
      <div>
        <p className="m-eyebrow">المجالات</p>
        <h1 style={{ margin: '4px 0 8px' }}>اختار طريقك</h1>
        <p className="m-lede">كل مجال رحلة لوحده: محطات بالترتيب، كل محطة ليها دروسها و اختبارها، و المحطة اللي بعدها بتتفتح لما تعدي اللي قبلها.</p>
      </div>
      <div className="m-row">
        <Badge tone="neutral"><span className="m-num">{tracks.length}</span> مجال</Badge>
        <Badge tone="neutral"><span className="m-num">{stations}</span> محطة</Badge>
        {joinedCount > 0 && <Badge tone="primary" icon={<Icon name="train" size={12} />}>مشترك في <span className="m-num">{joinedCount}</span></Badge>}
      </div>
    </div>

    <div className="m-fields">
      {tracks.map(t => {
        const joined = mine.get(t.id)
        const st = states.get(t.id)
        const hasTopics = t.phases.some(p => p.topics !== '[]')
        return (<article key={t.id} className="m-field" data-track={t.slug}>
          <div className="m-field__top">
            <span className="m-field__icon"><Icon name={MARK[t.slug] ?? 'map'} size={22} /></span>
            <div className="m-field__pills">
              {joined && <Badge tone="success" icon={<Icon name="check" size={12} />}>مشترك</Badge>}
              {!hasTopics && <Badge tone="neutral">عناوين بس</Badge>}
            </div>
          </div>
          <h2 className="m-field__title">
            <a className="m-field__link" href={`/tracks/${t.slug}`}><bdi>{t.title}</bdi></a>
          </h2>
          <p className="m-field__goal">{mixed(t.goal)}</p>
          <div className="m-field__meta">
            <span><span className="m-num">{t.phases.length}</span> محطة</span>
            <span aria-hidden="true">·</span>
            <span>المدة <bdi dir="ltr">{t.duration}</bdi></span>
            <span aria-hidden="true">·</span>
            <span>من الصفر للاحتراف</span>
          </div>
          {joined && st && (<div className="m-field__progress">
            <div className="m-spread" style={{ gap: 'var(--sp-2)' }}>
              <span className="m-fine m-num">{st.passedOrders.length} من {t.phases.length} محطة</span>
              <span className="m-fine m-num">{st.percent}%</span>
            </div>
            <Bar percent={st.percent} track />
          </div>)}
          <span className="m-field__foot">
            {joined ? 'كمّل الرحلة' : 'شوف المحطات'} <Icon name="chevron" size={16} />
          </span>
        </article>)
      })}
    </div>

    <p className="m-fine">مدد المنهج تقديرات من الملف الأصلي، مش مؤكدة. المجالات اللي عليها "عناوين بس" المنهج الأصلي كتب عنوان كل مرحلة فيها من غير بنود مواضيع.</p>
  </div>)
}
