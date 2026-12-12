// Move one curriculum item from one phase to another, keeping everything keyed to it.
//   node scripts/move-item.mjs <track> <fromPhase> <fromIdx> <toPhase> <toIdx> [topicIndex]
//
// Item keys are positional (track/phase/topic/item), so the move is a remap of two phases:
//   source: removing index f shifts every later key down by one
//   target: inserting at t shifts every key from t up by one
// Both maps are built from OLD keys before anything is written, so a row is remapped once and
// never twice. Lessons and questions are rewritten in parts and in the base copies the merge
// keeps; when both phases live in one file it is parsed once and written once.
import fs from 'node:fs'
import path from 'node:path'

const [track, fromPhase, fromIdxRaw, toPhase, toIdxRaw, topicRaw] = process.argv.slice(2)
const f = Number(fromIdxRaw)
const t = Number(toIdxRaw)
const topic = Number(topicRaw ?? 0)
const partsDir = 'content-src/parts'

// --- find the file that holds each phase, and the item array inside it
const holders = new Map() // file -> { data, kind, items: Map(phase -> items[]) }
const files = fs.readdirSync(partsDir).filter((x) => x.endsWith('.json')).map((x) => path.join(partsDir, x))
if (track === 'backend') files.push('content/backend.json')
for (const p of files) {
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  if (Array.isArray(d)) {
    if (track !== 'backend') continue
    const items = new Map()
    for (const ph of d) {
      const tp = (ph.topics || [])[topic]
      if (tp) items.set(String(ph.order), tp.items)
    }
    if (items.size) holders.set(p, { data: d, kind: 'backend', items })
  } else {
    const items = new Map()
    for (const ph of d.phases || []) {
      if (String(ph.track) !== track) continue
      const tp = (ph.topics || [])[topic]
      if (tp) items.set(String(ph.order), tp.items)
    }
    if (items.size) holders.set(p, { data: d, kind: 'part', items })
  }
}
const findHolder = (phase) => {
  for (const [p, h] of holders) if (h.items.has(String(phase))) return { path: p, ...h, items: h.items.get(String(phase)) }
  return null
}
const src = findHolder(fromPhase)
const dst = fromPhase === toPhase ? src : findHolder(toPhase)
if (!src || !dst) { console.error(`phase not found: ${!src ? fromPhase : toPhase}`); process.exit(1) }

const n = src.items.length
const m = dst.items.length
if (!(f >= 0 && f < n)) { console.error(`fromIdx ${f} outside 0..${n - 1}`); process.exit(1) }
if (!(t >= 0 && t <= m)) { console.error(`toIdx ${t} outside 0..${m}`); process.exit(1) }

// --- move the item itself
const [moved] = src.items.splice(f, 1)
dst.items.splice(t, 0, moved)

// --- old key -> new key
const key = (phase, i) => `${track}/${phase}/${topic}/${i}`
const remap = new Map()
for (let i = 0; i < n; i++) {
  if (i === f) continue
  remap.set(key(fromPhase, i), key(fromPhase, i > f ? i - 1 : i))
}
remap.set(key(fromPhase, f), key(toPhase, t))
if (fromPhase !== toPhase) {
  for (let i = 0; i < m; i++) remap.set(key(toPhase, i), key(toPhase, i >= t ? i + 1 : i))
}

// --- write the curriculum files once each
for (const [p, h] of holders) {
  fs.writeFileSync(p, JSON.stringify(h.data, null, 1) + (h.kind === 'backend' ? '\n' : ''))
}

// --- rewrite lessons and questions, base copies included
const rows = [...files.filter((p) => p.startsWith(partsDir)), 'content/lessons.json']
let lessons = 0, questions = 0
for (const p of rows) {
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  const isBase = !p.startsWith(partsDir)
  const list = isBase ? d : d.lessons || []
  let dirty = false
  for (const l of list) {
    const nk = remap.get(l.key)
    if (nk && nk !== l.key) { l.key = nk; lessons++; dirty = true }
  }
  if (dirty) fs.writeFileSync(p, JSON.stringify(d, null, 1) + (isBase ? '\n' : ''))
}
const qp = 'content/questions.json'
const qs = JSON.parse(fs.readFileSync(qp, 'utf8'))
let qdirty = false
for (const q of qs) {
  const nk = remap.get(q.lessonKey)
  if (nk && nk !== q.lessonKey) {
    q.lessonKey = nk
    q.phaseKey = nk.split('/').slice(0, 2).join('/')
    q.id = `${nk}#${String(q.id).split('#')[1]}`
    questions++
    qdirty = true
  }
}
if (qdirty) fs.writeFileSync(qp, JSON.stringify(qs, null, 1) + '\n')
// questions that live in parts move with their lesson too
for (const p of files.filter((x) => x.startsWith(partsDir))) {
  const d = JSON.parse(fs.readFileSync(p, 'utf8'))
  let dirty = false
  for (const q of d.questions || []) {
    const nk = remap.get(q.lessonKey)
    if (nk && nk !== q.lessonKey) {
      q.lessonKey = nk
      q.phaseKey = nk.split('/').slice(0, 2).join('/')
      q.id = `${nk}#${String(q.id).split('#')[1]}`
      questions++
      dirty = true
    }
  }
  if (dirty) fs.writeFileSync(p, JSON.stringify(d, null, 1))
}
console.log(`moved ${track} ${fromPhase}[${f}] -> ${toPhase}[${t}]: ${lessons} lessons, ${questions} questions remapped`)
