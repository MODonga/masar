// The track's progress as a ring that fills on arrival. The arc is drawn with SVG attributes so the
// correct value renders even when the animation does not run; CSS only animates the fill-in.
export default function ProgressRing({ percent, size = 64 }: { percent: number; size?: number }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)))
  const r = (size - 8) / 2, c = 2 * Math.PI * r, off = c * (1 - p / 100)
  return (<svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${p}%`}>
    <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} />
    <circle className="ring-fill" cx={size / 2} cy={size / 2} r={r} strokeDasharray={c} strokeDashoffset={off}
      style={{ '--c': `${c}`, '--off': `${off}` } as React.CSSProperties} />
  </svg>)
}
