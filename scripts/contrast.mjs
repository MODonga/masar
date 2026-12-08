// Measured contrast for every pair the design system actually puts on screen.
// Reads the token values out of app/globals.css so the table cannot drift from the CSS.
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
const root = css.slice(css.indexOf(':root {'), css.indexOf('\n}\n', css.indexOf(':root {')))

const token = (name) => {
  const m = root.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))
  if (!m) throw new Error(`token --${name} not found or not a hex value`)
  return m[1]
}

const srgb = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => srgb(parseInt(hex.slice(i, i + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// [foreground, background, smallest size the pair is used at]
const pairs = [
  ['ink', 'bone', 'body'],
  ['ink', 'paper', 'body'],
  ['ink', 'band', 'body'],
  ['ink-2', 'bone', 'body'],
  ['ink-2', 'paper', 'body'],
  ['ink-3', 'bone', 'small'],
  ['ink-3', 'paper', 'small'],
  ['forest', 'bone', 'body'],
  ['forest', 'paper', 'body'],
  ['forest', 'band', 'body'],
  ['on-forest', 'forest', 'body'],
  ['on-forest', 'forest-deep', 'body'],
  ['on-dark', 'ink', 'body'],
  ['on-dark-muted', 'ink', 'small'],
  ['on-dark-label', 'ink', 'small'],
  // direction 02: the indigo primary, the violet accent and the mint done state
  ['ink-2', 'band', 'body'],
  ['accent', 'bone', 'ui'],
  ['accent', 'paper', 'ui'],
  ['accent-ink', 'bone', 'body'],
  ['accent-ink', 'paper', 'body'],
  ['accent-ink', 'accent-tint', 'body'],
  ['forest', 'accent-tint', 'body'],
  ['ink', 'success', 'body'],
  ['success-ink', 'success', 'body'],
]
// 4.5 for anything at body size; 3.0 for text 19px+ or 14px+ bold, and for fine print at 11px
// 4.5 for text; 3.0 for a graphic that is not text (a bar, a ring, a 2px rule)
const need = (size) => (size === 'ui' ? 3.0 : 4.5)

let failed = 0
const rows = []
for (const [fg, bg, size] of pairs) {
  const r = ratio(token(fg), token(bg))
  const ok = r >= need(size)
  if (!ok) failed++
  rows.push(`${ok ? 'PASS' : 'FAIL'}  ${fg.padEnd(14)} on ${bg.padEnd(13)} ${r.toFixed(2).padStart(6)}:1  (needs ${need(size)}:1, ${size})`)
}
console.log(rows.join('\n'))
console.log(`\n${pairs.length - failed}/${pairs.length} pairs meet WCAG AA`)
if (failed) {
  console.error(`\n${failed} pair(s) below AA`)
  process.exit(1)
}
