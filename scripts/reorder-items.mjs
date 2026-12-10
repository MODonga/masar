// Reorder the items of one curriculum phase without breaking what is attached to them.
// Usage: node scripts/reorder-items.mjs <track> <phaseOrder> <oldIndex,oldIndex,...>
// The argument lists the OLD item indices in their NEW order. Item keys are positional
// (track/phase/topic/item), so every lesson, question, topic-source and topic-note that
// points at the phase is remapped in the same pass.
import fs from 'node:fs'
import path from 'node:path'

const [track, phaseArg, orderArg] = process.argv.slice(2)
const phase = String(phaseArg)
const newOrder = orderArg.split(',').map(Number) // newOrder[newPos] = oldIndex
if (!track || !phase || !newOrder.length) {
  console.error('usage: reorder-items.mjs <track> <phase> <oldIndex,...>')
  process.exit(1)
}
const oldIndexAt = newOrder
const newIndexAt = {}
oldIndexAt.forEach((old, pos) => { newIndexAt[old] = pos })

const partsDir = 'content-src/parts'
const files = fs.readdirSync(partsDir).filter((f) => f.endsWith('.json'))
let movedItems = 0, movedLessons = 0, movedQuestions = 0
const keyMap = new Map()

for (const f of files) {
  const p = path.join(partsDir, f)
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  let dirty = false
  for (const ph of d.phases || []) {
    if (String(ph.track) !== track || String(ph.order) !== phase) continue
    for (const tp of ph.topics || []) {
      const items = tp.items || []
      if (items.length !== newOrder.length) {
        console.error(`phase ${track}/${phase} has ${items.length} items, argument lists ${newOrder.length}`)
        process.exit(1)
      }
      tp.items = oldIndexAt.map((old) => items[old])
      movedItems = items.length
      dirty = true
    }
  }
  const remapLocal = (key) => {
    if (!key || !key.startsWith(prefix)) return key
    const rest = key.slice(prefix.length).split('/')
    if (rest.length !== 2) return key
    const [topic, item] = rest
    const old = Number(item)
    if (!(old in newIndexAt)) return key
    return `${prefix}${topic}/${newIndexAt[old]}`
  }
  for (const l of d.lessons || []) {
    const nk = remapLocal(l.key)
    if (nk !== l.key) { l.key = nk; movedLessons++; dirty = true }
  }
  for (const q of d.questions || []) {
    const nk = remapLocal(q.lessonKey)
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

// The source map and the notes are keyed the same way.
const prefix = `${track}/${phase}/`
const remap = (key) => {
  if (!key || !key.startsWith(prefix)) return key
  const rest = key.slice(prefix.length).split('/')
  if (rest.length !== 2) return key
  const [topic, item] = rest
  const old = Number(item)
  if (!(old in newIndexAt)) return key
  return `${prefix}${topic}/${newIndexAt[old]}`
}
for (const file of ['content-src/topic-sources.json', 'content-src/topic-notes.json']) {
  if (!fs.existsSync(file)) continue
  const m = JSON.parse(fs.readFileSync(file, 'utf8'))
  const out = {}
  for (const [k, v] of Object.entries(m)) {
    const nk = remap(k)
    out[nk] = v
  }
  fs.writeFileSync(file, JSON.stringify(out, null, 1))
}
console.log(`reordered ${track}/${phase}: ${movedItems} items, ${movedLessons} lessons, ${movedQuestions} questions`)
