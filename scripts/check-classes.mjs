// UI-04: a class name that resolves to nothing renders unstyled and nothing errors.
// The stylesheets are plain CSS under app/ (globals.css plus the design system's tokens.css and
// ui.css), so every token used in a className must appear in one of them as a selector. Run in CI;
// a typo fails the job instead of shipping.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const walk = dir => readdirSync(dir).flatMap(name => {
  if (name === 'node_modules' || name === '.next' || name === '.git') return []
  const p = join(dir, name)
  return statSync(p).isDirectory() ? walk(p) : [p]
})

// Every stylesheet the app ships, not just the one at the root: a class defined in the design
// system's ui.css is as real as one in globals.css.
const sheets = walk('app').filter(f => f.endsWith('.css'))
const defined = new Set()
for (const sheet of sheets) {
  const css = readFileSync(sheet, 'utf8')
  for (const m of css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) defined.add(m[1])
}

const files = walk('app').filter(f => /\.(tsx|jsx)$/.test(f))
const used = new Map()
for (const f of files) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g)) {
    const raw = m[1] ?? m[2] ?? ''
    for (const lit of raw.matchAll(/'([^']*)'|"([^"]*)"|`([^`]*)`/g)) {
      const text = lit[1] ?? lit[2] ?? lit[3] ?? ''
      if (text.includes('${')) continue
      for (const token of text.split(/\s+/).filter(Boolean)) {
        if (!/^-?[_a-zA-Z][\w-]*$/.test(token)) continue
        if (!used.has(token)) used.set(token, f)
      }
    }
  }
}
// The literal form className="a b" is not inside braces, so scan those too.
for (const f of files) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/className="([^"{}]*)"/g)) {
    for (const token of m[1].split(/\s+/).filter(Boolean)) if (!used.has(token)) used.set(token, f)
  }
}

const missing = [...used].filter(([token]) => !defined.has(token))
for (const [token, f] of missing) console.log(`MISSING .${token} used in ${f}`)
console.log(`checked ${used.size} class tokens across ${files.length} files against ${sheets.length} stylesheets: ${missing.length} missing`)
process.exit(missing.length ? 1 : 0)
