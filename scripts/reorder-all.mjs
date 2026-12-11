// Reorder one phase and move everything keyed by item position with it: curriculum items
// (part or content/backend.json), lessons and questions in parts, and the base copies in
// content/lessons.json + content/questions.json that the merge keeps for phases no part owns.
//   node scripts/reorder-all.mjs <track> <phase> <topicIndex> <oldIndex,...>
import fs from 'node:fs'
import path from 'node:path'

const [track, phaseArg, topicArgRaw, orderArg] = process.argv.slice(2)
const phase = String(phaseArg)
const topic = Number(topicArgRaw)
const newOrder = String(orderArg).split(',').map(Number)
const newIndexAt = {}
newOrder.forEach((old, pos) => { newIndexAt[old] = pos })
const prefix = `${track}/${phase}/${topic}/`

const reorder = (items, where) => {
  if (items.length !== newOrder.length) {
    console.error(`${where}: ${items.length} items, argument lists ${newOrder.length}`)
    process.exit(1)
  }
  return newOrder.map((old) => items[old])
}
const remapKey = (key) => {
  if (!String(key).startsWith(prefix)) return key
  const old = Number(String(key).slice(prefix.length))
  return old in newIndexAt ? prefix + newIndexAt[old] : key
}

let items = 0
for (const f of fs.readdirSync('content-src/parts').filter((x) => x.endsWith('.json'))) {
  const p = path.join('content-src/parts', f)
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  let dirty = false
  for (const ph of d.phases || []) {
    if (String(ph.track) !== track || String(ph.order) !== phase) continue
    const tp = (ph.topics || [])[topic]
    if (!tp) continue
    tp.items = reorder(tp.items || [], `${f} ${prefix}`)
    items += tp.items.length
    dirty = true
  }
  if (dirty) fs.writeFileSync(p, JSON.stringify(d, null, 1))
}
if (!items && track === 'backend') {
  const bp = 'content/backend.json'
  const backend = JSON.parse(fs.readFileSync(bp, 'utf8'))
  const ph = backend.find((p) => String(p.order) === phase)
  const tp = ph && ph.topics[topic]
  if (!tp) { console.error(`no topic ${prefix} in backend.json`); process.exit(1) }
  tp.items = reorder(tp.items || [], `backend.json ${prefix}`)
  items = tp.items.length
  fs.writeFileSync(bp, JSON.stringify(backend, null, 1) + '\n')
}

const moveRows = (rows, keyField, idField) => {
  let n = 0
  const oldKeys = rows.map((r) => r[keyField])
  rows.forEach((r, i) => {
    const nk = remapKey(r[keyField])
    if (nk !== r[keyField]) {
      if (idField) r[idField] = `${nk}#${String(r[idField]).split('#')[1]}`
      r[keyField] = nk
      if ('phaseKey' in r) r.phaseKey = nk.split('/').slice(0, 2).join('/')
      n++
    }
    void oldKeys[i]
  })
  return n
}

let lessons = 0, questions = 0
for (const f of fs.readdirSync('content-src/parts').filter((x) => x.endsWith('.json'))) {
  const p = path.join('content-src/parts', f)
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  let dirty = false
  const ln = moveRows(d.lessons || [], 'key')
  if (ln) { lessons += ln; dirty = true }
  // questions point at the lesson key, which has already moved, so remap by the same rule
  let qn = 0
  for (const q of d.questions || []) {
    const nk = remapKey(q.lessonKey)
    if (nk !== q.lessonKey) {
      q.lessonKey = nk
      q.phaseKey = nk.split('/').slice(0, 2).join('/')
      q.id = `${nk}#${String(q.id).split('#')[1]}`
      qn++
    }
  }
  if (qn) { questions += qn; dirty = true }
  if (dirty) fs.writeFileSync(p, JSON.stringify(d, null, 1))
}
for (const [file, field, idField] of [['content/lessons.json', 'key', null], ['content/questions.json', 'lessonKey', 'id']]) {
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'))
  const n = moveRows(rows, field, idField)
  if (n) fs.writeFileSync(file, JSON.stringify(rows, null, 1) + '\n')
  if (file.includes('lessons')) lessons += n
  else questions += n
}
console.log(`reordered ${prefix}: ${items} items, ${lessons} lessons, ${questions} questions`)
