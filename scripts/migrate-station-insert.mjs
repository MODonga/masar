// A lesson was inserted at the front of a station, so every item key in it moved one slot down.
// Progress is stored by those keys, so it moves with them, in one transaction, right after the seed
// and before the new content is served.
//   node scripts/migrate-station-insert.mjs <track> <phase>
// Safe to run twice: a key already in its new slot has no row one slot below it to collide with,
// and the rows are read, cleared and rewritten rather than shifted in place.
import { db } from '../lib/db.ts'

const [track, phaseArg] = process.argv.slice(2)
const phaseOrder = Number(phaseArg)
const shiftTick = (k) => {
  const m = /^(\d+):(\d+)$/.exec(k)
  return m ? `${m[1]}:${Number(m[2]) + 1}` : k
}
const bumpQuestionId = (id) => id.replace(/^(.*\/\d+\/\d+\/)(\d+)(#q\d+)$/, (m, pre, n, post) => `${pre}${Number(n) + 1}${post}`)

const tr = await db.track.findUnique({ where: { slug: track } })
if (!tr) throw new Error(`no track ${track}`)
const ph = await db.phase.findUnique({ where: { trackId_order: { trackId: tr.id, order: phaseOrder } } })
if (!ph) throw new Error(`no phase ${track}/${phaseArg}`)

let ticks = 0, progs = 0, attempts = 0
await db.$transaction(async (tx) => {
  // read, clear, write: shifting upward in place lands on the row that has not moved yet
  const rows = await tx.topicTick.findMany({ where: { phaseId: ph.id } })
  const wanted = new Map()
  for (const t of rows) wanted.set(`${t.userId}|${shiftTick(t.key)}`, t)
  await tx.topicTick.deleteMany({ where: { phaseId: ph.id } })
  for (const t of wanted.values()) {
    await tx.topicTick.create({ data: { userId: t.userId, phaseId: t.phaseId, key: shiftTick(t.key), createdAt: t.createdAt } })
    if (shiftTick(t.key) !== t.key) ticks++
  }

  for (const p of await tx.phaseProgress.findMany({ where: { phaseId: ph.id } })) {
    const done = JSON.parse(p.topicsDone || '[]')
    const next = [...new Set(done.map(shiftTick))]
    if (JSON.stringify(next) === JSON.stringify(done)) continue
    await tx.phaseProgress.update({ where: { id: p.id }, data: { topicsDone: JSON.stringify(next) } })
    progs++
  }

  // questionIds is a JSON array of ids; an attempt has to keep pointing at the same questions
  for (const a of await tx.quizAttempt.findMany({ where: { phaseId: ph.id } })) {
    let next = a.questionIds
    try {
      next = JSON.stringify(JSON.parse(a.questionIds).map(bumpQuestionId))
    } catch {
      next = a.questionIds.split(',').map(bumpQuestionId).join(',')
    }
    if (next === a.questionIds) continue
    await tx.quizAttempt.update({ where: { id: a.id }, data: { questionIds: next } })
    attempts++
  }
})
console.log(JSON.stringify({ phase: `${track}/${phaseArg}`, ticks, progs, attempts }))
