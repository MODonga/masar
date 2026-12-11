// Reorder the items of one curriculum phase without breaking what is attached to them.
//   node scripts/reorder-items.mjs <track> <phaseOrder> <oldIndex,oldIndex,...>
// The argument lists the OLD item indices in their NEW order. Item keys are positional
// (track/phase/topic/item), so every lesson, question, topic-source and topic-note that points
// at the phase is remapped in the same pass. Field phases live in content-src/parts/*.json;
// backend phases 1-3 live in content/backend.json and are edited there.
import fs from 'node:fs'
import path from 'node:path'

const raw = process.argv.slice(2)
// usage: <track> <phase> <order,...>  or  <track> <phase> <topicIndex> <order,...>
const topicArg = raw.length > 3 ? Number(raw[2]) : null
const [track, phaseArg] = raw
const orderArg = raw.length > 3 ? raw[3] : raw[2]
const phase = String(phaseArg)
const newOrder = String(orderArg || '').split(',').map(Number)
if (!track || !phase || !newOrder.length) {
  console.error('usage: reorder-items.mjs <track> <phase> <oldIndex,...>')
  process.exit(1)
}
const newIndexAt = {}
newOrder.forEach((old, pos) => { newIndexAt[old] = pos })

const reorderItems = (items, where) => {
  if (items.length !== newOrder.length) {
    console.error(`${where}: ${items.length} items, argument lists ${newOrder.length}`)
    process.exit(1)
  }
  return newOrder.map((old) => items[old])
}

const partsDir = 'content-src/parts'
const files = fs.readdirSync(partsDir).filter((f) => f.endsWith('.json'))
let movedItems = 0, movedLessons = 0, movedQuestions = 0, inPart = false

for (const f of files) {
  const p = path.join(partsDir, f)
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  let dirty = false
  for (const ph of d.phases || []) {
    if (String(ph.track) !== track || String(ph.order) !== phase) continue
    for (const [ti, tp] of (ph.topics || []).entries()) {
      if (topicArg !== null && ti !== topicArg) continue
      tp.items = reorderItems(tp.items || [], `${f} ${track}/${phase}/${ti}`)
      movedItems = tp.items.length
      inPart = true
      dirty = true
    }
  }
  if (dirty) fs.writeFileSync(p, JSON.stringify(d, null, 1))
}

if (!inPart && track === 'backend') {
  const bp = 'content/backend.json'
  const backend = JSON.parse(fs.readFileSync(bp, 'utf8'))
  const ph = backend.find((p) => String(p.order) === phase)
  if (!ph) { console.error(`phase backend/${phase} not in backend.json`); process.exit(1) }
  for (const [ti, tp] of (ph.topics || []).entries()) {
    if (topicArg !== null && ti !== topicArg) continue
    tp.items = reorderItems(tp.items || [], `content/backend.json ${track}/${phase}/${ti}`)
    movedItems = tp.items.length
  }
  fs.writeFileSync(bp, JSON.stringify(backend, null, 1) + '\n')
}

const prefix = `${track}/${phase}/`
const remap = (key) => {
  if (!key || !key.startsWith(prefix)) return key
  const rest = key.slice(prefix.length).split('/')
  if (rest.length !== 2) return key
  if (topicArg !== null && Number(rest[0]) !== topicArg) return key
  const old = Number(rest[1])
  if (!(old in newIndexAt)) return key
  return `${prefix}${rest[0]}/${newIndexAt[old]}`
}

for (const f of files) {
  const p = path.join(partsDir, f)
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  let dirty = false
  for (const l of d.lessons || []) {
    const nk = remap(l.key)
    if (nk !== l.key) { l.key = nk; movedLessons++; dirty = true }
  }
  for (const q of d.questions || []) {
    const nk = remap(q.lessonKey)
    if (nk !== q.lessonKey) {
      q.lessonKey = nk
      q.phaseKey = nk.split('/').slice(0, 2).join('/')
      q.id = `${nk}#${String(q.id).split('#')[1] || 'q1'}`
      movedQuestions++
      dirty = true
    }
  }
  if (dirty) fs.writeFileSync(p, JSON.stringify(d, null, 1))
}

for (const file of ['content-src/topic-sources.json', 'content-src/topic-notes.json']) {
  if (!fs.existsSync(file)) continue
  const m = JSON.parse(fs.readFileSync(file, 'utf8'))
  const out = {}
  for (const [k, v] of Object.entries(m)) out[remap(k)] = v
  fs.writeFileSync(file, JSON.stringify(out, null, 1))
}
console.log(`reordered ${track}/${phase}: ${movedItems} items, ${movedLessons} lessons, ${movedQuestions} questions`)
