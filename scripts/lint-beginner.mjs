// Beginner lint: the two rules Mohamed asked for, applied to every lesson in the tree.
//   1. Short sentences: an explanation sentence longer than 22 words is flagged.
//   2. No term before it is taught: a curated glossary of terms, each tied to the topic that
//      teaches it; a lesson that uses the term before that topic appears in the same track is flagged.
// Exit code 1 when anything is flagged, so CI can hold the line once the tree is clean.
import fs from 'node:fs'

const L = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const MAX_WORDS = 22
const GLOSSARY = [
  { term: 'GetType', use: /GetType\s*\(/, teaches: /classes?|objects?|type system|data types|value types/i },
  { term: 'class', use: /\bclass\s+[A-Za-z_]\w*/, teaches: /classes?|objects?/i },
  { term: 'interface', use: /\binterface\s+[A-Za-z_]\w*/, teaches: /interfaces?|abstraction/i },
  // Arrow functions are basic JavaScript, not a term to be taught later; only real delegate
  // syntax (C#) is tracked, which is what a beginner track introduces in its own lesson.
  { term: 'delegate', use: /\bdelegate\s*\(|\bAction<|\bFunc</, teaches: /delegates?|events?|functions?/i },
  { term: 'generics', use: /<\s*[A-Z]\w*\s*>/, teaches: /generics?|types/i },
  { term: 'async/await', use: /\bawait\b/, teaches: /async|await|promises?/i },
  { term: 'try/catch', use: /\bcatch\s*\(/, teaches: /errors?|exceptions?|error handling/i },
]
const byTrack = new Map()
for (const l of L) {
  if (!byTrack.has(l.trackSlug)) byTrack.set(l.trackSlug, [])
  byTrack.get(l.trackSlug).push(l)
}
const pos = (l) => [l.phaseOrder, ...l.key.split('/').slice(2).map(Number)]
const cmp = (a, b) => { const x = pos(a), y = pos(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d } return 0 }

const allow = fs.existsSync('content-src/beginner-allow.json') ? JSON.parse(fs.readFileSync('content-src/beginner-allow.json', 'utf8')) : {}
const allowed = (v) => (allow[v.key] || []).includes(v.rule) || (allow[v.key] || []).includes(v.rule + ':' + v.detail)
const out = []
for (const [track, list] of byTrack) {
  list.sort(cmp)
  for (let i = 0; i < list.length; i++) {
    const l = list[i]
    const prose = [l.explanation || '', ...(l.sections || []).map((s) => s.body || '')].join(' ')
    const code = l.code || ''
    for (const s of prose.split(/(?<=[.!؟?])\s+/)) {
      const words = s.trim().split(/\s+/).filter(Boolean).length
      if (words > MAX_WORDS) out.push({ rule: 'long-sentence', track, key: l.key, detail: words + ' words' })
    }
    for (const g of GLOSSARY) {
      if (!g.use.test(code + '\n' + prose)) continue
      const taught = list.findIndex((x, k) => k <= i && g.teaches.test(x.topic))
      if (taught < 0) out.push({ rule: 'term-before-taught', track, key: l.key, detail: g.term })
    }
  }
}
const kept = out.filter((v) => !allowed(v))
fs.writeFileSync('content-src/beginner-lint.json', JSON.stringify(kept, null, 1))
out.length = 0
out.push(...kept)

// Ratchet: the baseline records what the tree already has, so CI only fails on new flags.
const id = (v) => (v.rule === 'long-sentence' ? `${v.rule}|${v.key}` : `${v.rule}|${v.key}|${v.detail}`)
const BASE = 'content-src/beginner-baseline.json'
if (process.argv.includes('--write-baseline')) {
  fs.writeFileSync(BASE, JSON.stringify(kept.map(id).sort(), null, 1))
  console.log('baseline written:', kept.length)
} else if (fs.existsSync(BASE)) {
  const base = new Set(JSON.parse(fs.readFileSync(BASE, 'utf8')))
  const fresh = kept.filter((v) => !base.has(id(v)))
  console.log('new flags since baseline:', fresh.length)
  for (const v of fresh.slice(0, 20)) console.log('  NEW', v.rule, v.key, v.detail)
  if (fresh.length) process.exitCode = 1
}
const byRule = {}
for (const v of out) byRule[v.rule] = (byRule[v.rule] || 0) + 1
console.log('lessons:', L.length, 'flags:', out.length, JSON.stringify(byRule))
const perTrack = {}
for (const v of out) perTrack[v.track] = (perTrack[v.track] || 0) + 1
console.log(Object.entries(perTrack).sort((a, b) => b[1] - a[1]).map(([t, n]) => n + ' ' + t).join(' | '))
