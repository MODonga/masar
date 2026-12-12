// Measured contrast for every pair the design system actually puts on screen.
// Reads the token values out of app/globals.css so the table cannot drift from the CSS.
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
const block = (from) => css.slice(css.indexOf(':root {', from), css.indexOf('\n}\n', css.indexOf(':root {', from)))
const darkAt = css.indexOf('@media (prefers-color-scheme: dark)')
// The dark theme repeats the token names inside a media query, so each palette is read from its own
// block and the same pairs are measured against both.
const palettes = { light: block(0), ...(darkAt > 0 ? { dark: block(darkAt) } : {}) }

// A theme block only overrides what differs; every other token keeps the base value.
const tokenIn = (root, base = root) => (name) => {
  const m = root.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`)) || base.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))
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
let total = 0
for (const [name, root] of Object.entries(palettes)) {
  const token = tokenIn(root, palettes.light)
  // `ink` is text in the dark theme, so a pair that paints on it is a light-theme pair only: the
  // near-black surfaces are #090B16 there and are checked against --on-dark below.
  // In the dark theme `ink` is the light text colour, so two light-only rules drop out: a pair that
  // paints on ink (those surfaces are #090B16 there, measured below) and the mint fill that carries
  // plain ink in the light theme (the done pill always carries --success-ink).
  const mine = pairs.filter(([fg, bg]) => name === 'light' || (bg !== 'ink' && !(fg === 'ink' && bg === 'success')))
  const rows = []
  for (const [fg, bg, size] of mine) {
    const r = ratio(token(fg), token(bg))
    const ok = r >= need(size)
    total++
    if (!ok) failed++
    rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(5)} ${fg.padEnd(14)} on ${bg.padEnd(13)} ${r.toFixed(2).padStart(6)}:1  (needs ${need(size)}:1, ${size})`)
  }
  if (name === 'dark') {
    for (const [fg, bg, size] of [['on-dark', 'ink', 'body'], ['on-dark-muted', 'ink', 'small']]) {
      // measured against the band colour the dark theme actually uses, not against the token name
      const r = ratio(token(fg), '#090B16')
      const ok = r >= need(size)
      total++
      if (!ok) failed++
      rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(5)} ${fg.padEnd(14)} on #090B16       ${r.toFixed(2).padStart(6)}:1  (needs ${need(size)}:1, ${size})`)
    }
  }
  console.log(rows.join('\n'))
}
console.log(`\n${total - failed}/${total} pairs meet WCAG AA`)
if (failed) {
  console.error(`\n${failed} pair(s) below AA`)
  process.exit(1)
}
