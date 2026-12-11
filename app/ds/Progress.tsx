import { Icon } from './icons'

// The ring's box is a class, not a width attribute: an inline style never reaches the browser under
// this app's CSP, so the size is one of the four the stylesheet knows.
const RING_SIZE: Record<number, string> = { 72: 'm-ring--s72', 88: 'm-ring--s88', 96: 'm-ring--s96', 104: 'm-ring--s104' }

// A ring for the one number that matters on a screen, a bar for the same number in a row.
// The value is written as text inside the ring, so the number is readable without colour.
export function Ring({ percent, size = 88, stroke = 8, label }: { percent: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <span className={`m-ring${size >= 100 ? ' m-ring--lg' : ''} ${RING_SIZE[size] ?? RING_SIZE[88]}`}
      role="img" aria-label={label ?? `${pct}% مكتمل`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--brand)" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} />
      </svg>
      <span className="m-ring__value m-num">{pct}%</span>
    </span>
  )
}

export function Bar({ percent, tall, track }: { percent: number; tall?: boolean; track?: boolean }) {
  const pct = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <div className={`m-bar${tall ? ' m-bar--tall' : ''}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <span className={`m-bar__fill m-bar__fill--p${pct}${track ? ' m-bar__fill--track' : ''}`} />
    </div>
  )
}

export function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="m-stat">
      <span className="m-stat__n m-num">{value}</span>
      <span className="m-stat__l">{label}</span>
    </div>
  )
}

/** The one place a station state is turned into a word, a colour and an icon. */
export type StationState = 'completed' | 'current' | 'open' | 'locked' | 'failed' | 'review'

export const STATE_WORD: Record<StationState, string> = {
  completed: 'اجتزتها',
  current: 'أنت هنا',
  open: 'متاحة',
  locked: 'مقفولة',
  failed: 'لم تجتز',
  review: 'قيد المراجعة',
}

export function StateBadge({ state }: { state: StationState }) {
  const tone = state === 'completed' ? 'success' : state === 'current' ? 'primary' : state === 'failed' ? 'danger' : state === 'review' ? 'reward' : 'neutral'
  const icon = state === 'completed' ? <Icon name="check" size={12} />
    : state === 'locked' ? <Icon name="lock" size={12} />
      : state === 'failed' ? <Icon name="retry" size={12} />
        : state === 'review' ? <Icon name="clock" size={12} />
          : state === 'current' ? <Icon name="train" size={12} /> : null
  return <span className={`m-badge m-badge--${tone}`}>{icon}{STATE_WORD[state]}</span>
}
