// Put every lesson of one phase back on the item it teaches.
//   node scripts/align-lessons.mjs <track> <phase>
// Keys are positional, so after a reorder a lesson can sit one slot off. This maps each lesson
// to the item whose name equals the lesson's own topic, rewrites the key, refreshes the source
// slug from the curriculum item, and moves the lesson's questions with it.
import fs from 'node:fs'
import path from 'node:path'

const [track, phaseArg, topicArgRaw] = process.argv.slice(2)
const phase = String(phaseArg)
const topicArg = topicArgRaw === undefined ? null : Number(topicArgRaw)
const fields = JSON.parse(fs.readFileSync('content/fields.json', 'utf8'))
const backend = JSON.parse(fs.readFileSync('content/backend.json', 'utf8'))
const SLUG = {
  'DevOps Engineering': 'devops', 'Penetration Testing & Cybersecurity': 'pentesting',
  'Mobile Application Development': 'mobile', 'Data Engineering': 'data-engineering',
  'QA Automation Engineering': 'qa-automation', 'Desktop Application Development': 'desktop',
  'Game Development Engineering': 'game-dev', 'Odoo ERP Development & Business Systems': 'odoo',
  'Web Frontend Engineering': 'web', 'UI Design': 'ui-design',
}
const topicsOf = (() => {
  if (track === 'backend') return backend.find((p) => String(p.order) === phase)?.topics || []
  const f = fields.find((x) => SLUG[x.title] === track)
  return f?.phaseTopics?.find((p) => String(p.order) === phase)?.topics || []
})()
const items = topicsOf.flatMap((t) => t.items)
// A phase can hold several topics; keys carry the topic index, so an alignment pass is scoped to one.
const inScope = (key) => {
  if (!String(key).startsWith(`${track}/${phase}/`)) return false
  if (topicArg === null) return true
  return Number(String(key).slice(`${track}/${phase}/`.length).split('/')[0]) === topicArg
}
const scopeItems = topicArg === null ? items : (topicsOf[topicArg]?.items || [])
if (!items.length) { console.error(`no items for ${track}/${phase}`); process.exit(1) }
const indexByName = new Map()
scopeItems.forEach((it, i) => { if (!indexByName.has(it.name)) indexByName.set(it.name, i) })

const partsDir = 'content-src/parts'
const files = fs.readdirSync(partsDir).filter((f) => f.endsWith('.json'))
const prefix = `${track}/${phase}/`
let moved = 0
const keyMap = new Map()
for (const f of files) {
  const p = path.join(partsDir, f)
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  let dirty = false
  for (const l of d.lessons || []) {
    if (!inScope(l.key)) continue
    const target = indexByName.get(l.topic)
    if (target === undefined) continue
    const parts = l.key.slice(prefix.length).split('/')
    const nk = `${prefix}${parts[0]}/${target}`
    const item = scopeItems[target]
    if (nk !== l.key || l.sourceSlug !== item.source) {
      keyMap.set(l.key, nk)
      l.key = nk
      l.sourceSlug = item.source
      moved++
      dirty = true
    }
  }
  for (const q of d.questions || []) {
    const nk = keyMap.get(q.lessonKey)
    if (!nk) continue
    q.lessonKey = nk
    q.phaseKey = nk.split('/').slice(0, 2).join('/')
    q.id = `${nk}#${String(q.id).split('#')[1] || 'q1'}`
    dirty = true
  }
  if (dirty) fs.writeFileSync(p, JSON.stringify(d, null, 1))
}
// content/lessons.json and content/questions.json are a base the merge keeps: lessons in a phase
// no part owns live only there, so they are aligned in place too.
const LP = 'content/lessons.json', QP = 'content/questions.json'
const baseLessons = JSON.parse(fs.readFileSync(LP, 'utf8'))
const baseQuestions = JSON.parse(fs.readFileSync(QP, 'utf8'))
const baseMap = new Map()
let baseMoved = 0
for (const l of baseLessons) {
  if (!inScope(l.key)) continue
  const target = indexByName.get(l.topic)
  if (target === undefined) continue
  const parts = l.key.slice(prefix.length).split('/')
  const nk = `${prefix}${parts[0]}/${target}`
  const item = scopeItems[target]
  if (nk !== l.key || l.sourceSlug !== item.source) {
    baseMap.set(l.key, nk)
    l.key = nk
    l.sourceSlug = item.source
    baseMoved++
  }
}
for (const q of baseQuestions) {
  const nk = baseMap.get(q.lessonKey)
  if (!nk) continue
  q.lessonKey = nk
  q.phaseKey = nk.split('/').slice(0, 2).join('/')
  q.id = `${nk}#${String(q.id).split('#')[1] || 'q1'}`
}
if (baseMoved) {
  fs.writeFileSync(LP, JSON.stringify(baseLessons, null, 1) + '\n')
  fs.writeFileSync(QP, JSON.stringify(baseQuestions, null, 1) + '\n')
}
console.log(`aligned ${track}/${phase}: ${moved} part lessons, ${baseMoved} base lessons moved onto their item`)
