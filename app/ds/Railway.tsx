import type { CSSProperties } from 'react'

/** The railway the whole identity rests on: two rails, sleepers, a station for every stop and the
    train parked on the one the learner is standing at. It is drawn with background layers, so the
    only thing a page passes in is a list of states, and nothing depends on an inline width the
    CSP would drop before hydration. */
export type RailStop = 'done' | 'current' | 'ahead' | 'locked'

const LABEL: Record<RailStop, string> = { done: 'عديتها', current: 'القطار هنا', ahead: 'جاية', locked: 'مقفولة' }

function TrainGlyph() {
  return (
    <svg viewBox="0 0 44 26" width="36" height="21" aria-hidden="true" focusable="false">
      <rect x="3" y="1.5" width="38" height="15" rx="6" fill="var(--primary)" />
      <rect x="8" y="5" width="9" height="6" rx="2" fill="var(--on-primary)" opacity=".9" />
      <rect x="21" y="5" width="9" height="6" rx="2" fill="var(--on-primary)" opacity=".9" />
      <rect x="33" y="6" width="5" height="4" rx="1.5" fill="var(--on-primary)" opacity=".55" />
      <circle cx="13" cy="20" r="3.4" fill="var(--text)" />
      <circle cx="31" cy="20" r="3.4" fill="var(--text)" />
      <rect x="4" y="16" width="36" height="1.6" rx=".8" fill="var(--on-primary)" opacity=".35" />
    </svg>
  )
}

export function Railway({ stops, label, style }: { stops: RailStop[]; label: string; style?: CSSProperties }) {
  return (
    <ol className="m-rwy" role="img" aria-label={label} style={style}>
      {stops.map((s, i) => (
        <li key={i} className={`m-rwy__stop m-rwy__stop--${s}`}>
          <span className="m-rwy__train">{s === 'current' ? <TrainGlyph /> : null}</span>
          <span className="m-rwy__dot" />
          <span className="m-rwy__n">{i + 1}</span>
          <span className="sr-only">{`المحطة ${i + 1}: ${LABEL[s]}`}</span>
        </li>
      ))}
    </ol>
  )
}
