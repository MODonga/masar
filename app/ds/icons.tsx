import type { SVGProps } from 'react'

// Lucide-shaped icons at 24px, drawn inline: the platform ships no icon dependency, and an icon
// here is one path string a reader can check. Stroke is currentColor, so a state colour carries
// into the icon without a second class.
export type IconName =
  | 'train' | 'check' | 'lock' | 'chevron' | 'back' | 'sun' | 'moon'
  | 'home' | 'map' | 'compass' | 'trophy' | 'user' | 'retry' | 'clock'
  | 'external' | 'flag' | 'book' | 'target' | 'spark'

const PATHS: Record<IconName, string[]> = {
  train: ['M4 3h16a1 1 0 0 1 1 1v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V4a1 1 0 0 1 1-1Z', 'M3 11h18', 'M8 21l-2 2', 'M16 21l2 2'],
  check: ['M20 6 9 17l-5-5'],
  lock: ['M3 11h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M7 11V7a5 5 0 0 1 10 0v4'],
  chevron: ['m15 18-6-6 6-6'],
  back: ['M19 12H5', 'm12 19-7-7 7-7'],
  sun: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'M12 2v2', 'M12 20v2', 'm4.9 4.9 1.4 1.4', 'm17.7 17.7 1.4 1.4', 'M2 12h2', 'M20 12h2', 'm4.9 19.1 1.4-1.4', 'm17.7 6.3 1.4-1.4'],
  moon: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
  home: ['m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 21v-8h6v8'],
  map: ['m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z', 'M9 3v15', 'M15 6v15'],
  compass: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'm16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z'],
  trophy: ['M8 21h8', 'M12 17v4', 'M7 4h10v5a5 5 0 0 1-10 0z', 'M7 6H4v2a3 3 0 0 0 3 3', 'M17 6h3v2a3 3 0 0 1-3 3'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'M4 21a8 8 0 0 1 16 0'],
  retry: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M12 7v5l3 2'],
  external: ['M15 3h6v6', 'M10 14 21 3', 'M21 14v7H3V3h7'],
  flag: ['M4 15s1-1 4-1 5 2 8 2 4-1 4-1V4s-1 1-4 1-5-2-8-2-4 1-4 1z', 'M4 22v-7'],
  book: ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
  target: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'M12 11.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1Z'],
  spark: ['m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z', 'M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z'],
}

export function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...rest}>
      {PATHS[name].map((d, i) => <path key={i} d={d} />)}
    </svg>
  )
}
