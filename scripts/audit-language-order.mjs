// A lesson must not be written in a language the track has not introduced yet.
// Every curriculum item carries a `source` tag (php, js, ts, csharp...). For each track this
// finds the first item index per language family, then flags lessons whose phase sits before
// the first item of the language their code is written in. No keyword guessing: the language
// comes from the curriculum's own tags and from the lesson's own lang field.
import fs from 'node:fs'

const fields = JSON.parse(fs.readFileSync('content/fields.json', 'utf8'))
const backend = JSON.parse(fs.readFileSync('content/backend.json', 'utf8'))
const L = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const SLUG = {
  'DevOps Engineering': 'devops', 'Penetration Testing & Cybersecurity': 'pentesting',
  'Mobile Application Development': 'mobile', 'Data Engineering': 'data-engineering',
  'QA Automation Engineering': 'qa-automation', 'Desktop Application Development': 'desktop',
  'Game Development Engineering': 'game-dev', 'Odoo ERP Development & Business Systems': 'odoo',
  'Web Frontend Engineering': 'web', 'UI Design': 'ui-design',
}
const fam = (s) => {
  s = String(s || '').toLowerCase()
  if (/^php/.test(s)) return 'php'
  if (/^cs|csharp|dotnet/.test(s)) return 'csharp'
  if (/^ts|typescript|tsx/.test(s)) return 'ts'
  if (/^js|javascript|node|react|next/.test(s)) return 'js'
  if (/python/.test(s)) return 'python'
  if (/sql|postgres|mysql/.test(s)) return 'sql'
  if (/bash|shell/.test(s)) return 'bash'
  return s || 'unknown'
}
const items = new Map()
const push = (track, phase, list) => {
  if (!items.has(track)) items.set(track, [])
  list.forEach((it, ii) => items.get(track).push({ phase, ii, name: it.name, family: fam(it.source) }))
}
for (const f of fields) {
  const t = SLUG[f.title] || f.title
  for (const p of f.phaseTopics || []) for (const tp of p.topics || []) push(t, p.order, tp.items)
}
for (const b of backend) for (const tp of b.topics || []) push('backend', b.order, tp.items)

const firstSeen = {}
for (const [track, list] of items) {
  const seen = {}
  list.forEach((it, i) => { if (!(it.family in seen)) seen[it.family] = { i, phase: it.phase, name: it.name } })
  firstSeen[track] = seen
}
const flags = []
for (const l of L) {
  if (!l.lang || l.lang === 'reading') continue
  const track = l.trackSlug
  const list = items.get(track)
  if (!list) continue
  const f = fam(l.lang)
  const first = firstSeen[track][f]
  if (!first) continue
  if (l.phaseOrder < first.phase) {
    flags.push({ track, key: l.key, topic: l.topic, lang: l.lang, lessonPhase: l.phaseOrder, langFirstPhase: first.phase, langFirstTopic: first.name })
  }
}
fs.writeFileSync('content-src/language-order-audit.json', JSON.stringify(flags, null, 1))
const per = {}
for (const x of flags) per[x.track] = (per[x.track] || 0) + 1
console.log('flags:', flags.length, JSON.stringify(per))
for (const x of flags.slice(0, 20)) console.log(x.track, x.key, x.topic.slice(0, 34), '|', x.lang, 'phase', x.lessonPhase, '<', 'first', x.lang, 'in phase', x.langFirstPhase)
