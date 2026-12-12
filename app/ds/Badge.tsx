import type { ReactNode } from 'react'

// A badge is a state word, never a sentence. Six tones cover every station state and every
// small fact a card needs to state.
export type BadgeTone = 'neutral' | 'success' | 'reward' | 'danger' | 'info' | 'primary' | 'outline'

export function Badge({ tone = 'neutral', icon, children, className }: {
  tone?: BadgeTone; icon?: ReactNode; children: ReactNode; className?: string
}) {
  return <span className={['m-badge', `m-badge--${tone}`, className].filter(Boolean).join(' ')}>
    {icon}{children}
  </span>
}
