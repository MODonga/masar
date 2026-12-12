import type { IconName } from '@/app/ds'

// Each field keeps its own mark, so a list of eleven reads as eleven journeys rather than one row
// repeated eleven times. The colour comes from --track-<slug> in tokens.css.
export const FIELD_MARK: Record<string, IconName> = {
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

export const fieldMark = (slug: string): IconName => FIELD_MARK[slug] ?? 'map'
