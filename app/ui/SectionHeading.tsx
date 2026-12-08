import type { ReactNode } from 'react'

export function SectionHeading({ eyebrow, title, action, titleId }: { eyebrow?: ReactNode; title: ReactNode; action?: ReactNode; titleId?: string }) {
  return (
    <div className="ui-section-head">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 id={titleId}>{title}</h2>
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  )
}
