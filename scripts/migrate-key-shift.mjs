// Content inserted lessons mid-phase, so positional keys moved. Progress is stored by those keys,
// so it moves with them: ticks, phaseProgress.topicsDone and quizAttempt.questionIds are rewritten
// through a map built by matching each lesson to itself (topic + lang + source + phase), never by
// assuming an offset. One transaction per phase. Safe to run twice: a second run finds nothing to map.
//   node scripts/migrate-key-shift.mjs <old-lessons.json> [--apply]
import fs from 'node:fs'
import { db } from '../lib/db.ts'

const [oldPath, flag] = process.argv.slice(2)
const apply = flag === '--apply'
const oldL = JSON.parse(fs.readFileSync(oldPath, 'utf8'))
const newL = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const id = (l) => `${l.trackSlug}/${l.phaseOrder}|${l.topic}|${l.lang}|${l.sourceSlug}`

const oldBy = new Map(), newBy = new Map()
for (const l of oldL) oldBy.set(id(l), (oldBy.get(id(l)) || []).concat(l.key))
for (const l of newL) newBy.set(id(l), (newBy.get(id(l)) || []).concat(l.key))

const map = new Map() // oldKey -> newKey
const unmapped = []
for (const l of oldL) {
  const n = newBy.get(id(l))
  if (n && n.length === 1) map.set(l.key, n[0])
  else unmapped.push(l.key)
}
const moved = [...map].filter(([a, b]) => a !== b)
console.log(JSON.stringify({ old: oldL.length, new: newL.length, mapped: map.size, moved: moved.length, unmapped: unmapped.length, sample: moved.slice(0, 5) }))
if (unmapped.length) console.log('UNMAPPED', unmapped.slice(0, 10))

const remapKey = (k, oldPhase, newPhase) => {
  // tick key is "topic:item"
  const [t, i] = k.split(':')
  const nk = map.get(`${oldPhase}/${t}/0/${i}`)
  if (!nk) return null
  const p = nk.split('/')
  return `${p[2]}:${p[3]}`
}
const remapQuestion = (qid) => {
  const m = /^(.*?)\/(\d+)\/(\d+)\/(\d+)(#q\d+)$/.exec(qid)
  if (!m) return null
  const nk = map.get(`${m[1]}/${m[2]}/${m[3]}/${m[4]}`)
  return nk ? nk + m[5] : null
}

const byPhase = new Map()
for (const [a, b] of moved) {
  const ph = a.split('/').slice(0, 2).join('/')
  if (!byPhase.has(ph)) byPhase.set(ph, { old: [], new: [] })
  byPhase.get(ph).old.push(a); byPhase.get(ph).new.push(b)
}

const report = []
for (const [ph, { old: oldKeys }] of byPhase) {
  const [track, phaseArg] = ph.split('/')
  const tr = await db.track.findUnique({ where: { slug: track } })
  if (!tr) { report.push({ phase: ph, skipped: 'no track' }); continue }
  const phase = await db.phase.findUnique({ where: { trackId_order: { trackId: tr.id, order: Number(phaseArg) } } })
  if (!phase) { report.push({ phase: ph, skipped: 'no phase' }); continue }
  const ticks = await db.topicTick.findMany({ where: { phaseId: phase.id } })
  const progs = await db.phaseProgress.findMany({ where: { phaseId: phase.id } })
  const attempts = await db.quizAttempt.findMany({ where: { phaseId: phase.id } })
  let t = 0, p = 0, a = 0
  const newTicks = new Map()
  for (const row of ticks) {
    const nk = remapKey(row.key, ph, ph)
    if (!nk || nk === row.key) { newTicks.set(row.userId + '|' + row.key, { key: row.key, userId: row.userId, createdAt: row.createdAt }); continue }
    newTicks.set(row.userId + '|' + nk, { key: nk, userId: row.userId, createdAt: row.createdAt }); t++
  }
  const newProgs = []
  for (const pr of progs) {
    let done
    try { done = JSON.parse(pr.topicsDone || '[]') } catch { done = [] }
    const next = [...new Set(done.map((k) => remapKey(k, ph, ph) || k))]
    if (JSON.stringify(next) !== JSON.stringify(done)) p++
    newProgs.push({ id: pr.id, topicsDone: JSON.stringify(next) })
  }
  const newAttempts = []
  for (const at of attempts) {
    let list
    try { list = JSON.parse(at.questionIds) } catch { list = String(at.questionIds).split(',') }
    const next = list.map((q) => remapQuestion(q) || q)
    if (JSON.stringify(next) !== JSON.stringify(list)) a++
    newAttempts.push({ id: at.id, questionIds: JSON.stringify(next) })
  }
  if (apply && (t || p || a)) {
    await db.$transaction(async (tx) => {
      await tx.topicTick.deleteMany({ where: { phaseId: phase.id } })
      for (const v of newTicks.values()) await tx.topicTick.create({ data: { userId: v.userId, phaseId: phase.id, key: v.key, createdAt: v.createdAt } })
      for (const v of newProgs) await tx.phaseProgress.update({ where: { id: v.id }, data: { topicsDone: v.topicsDone } })
      for (const v of newAttempts) await tx.quizAttempt.update({ where: { id: v.id }, data: { questionIds: v.questionIds } })
    })
  }
  report.push({ phase: ph, ticks: t, progressRows: p, attempts: a })
}
console.log(JSON.stringify({ applied: apply, report }, null, 1))
