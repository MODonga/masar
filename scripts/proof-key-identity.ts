import fs from 'node:fs'
import { db } from '../lib/db.ts'
async function main() {
  const tracks = await db.track.findMany()
  const trackById = new Map(tracks.map((t) => [t.id, t.slug]))
  const phases = await db.phase.findMany()
  const phaseById = new Map(phases.map((p) => [p.id, { track: trackById.get(p.trackId)!, order: p.order }]))
  const lessons = new Map<string, string>()
  for (const l of await db.lesson.findMany()) {
    const parts = l.key.split('/')
    lessons.set(`${l.trackSlug}/${l.phaseOrder}/${parts[2]}:${parts[3]}`, `${l.topic}|${l.lang}|${l.sourceSlug}`)
  }
  const idOfTick = (phaseId: string, key: string) => {
    const p = phaseById.get(phaseId)
    if (!p || !p.track) return 'NO-PHASE'
    return lessons.get(`${p.track}/${p.order}/${key}`) ?? 'MISSING'
  }
  const idOfQ = (qid: string) => {
    const m = /^(.*?)\/(\d+)\/(\d+)\/(\d+)#/.exec(qid)
    return m ? lessons.get(`${m[1]}/${m[2]}/${m[3]}:${m[4]}`) ?? 'MISSING' : 'MISSING'
  }
  const ticks = await db.topicTick.findMany()
  const progs = await db.phaseProgress.findMany()
  const attempts = await db.quizAttempt.findMany()
  const users = await db.user.findMany({ select: { id: true, email: true } })
  const snap = {
    lessons: lessons.size,
    ticks: ticks.map((t) => ({ u: t.userId, p: t.phaseId, k: t.key, id: idOfTick(t.phaseId, t.key) })),
    progs: progs.map((p) => ({
      u: p.userId, p: p.phaseId, done: p.topicsDone,
      ids: (JSON.parse(p.topicsDone || '[]') as string[]).map((k) => idOfTick(p.phaseId, k)),
    })),
    attempts: attempts.map((a) => ({
      id: a.id,
      ids: (() => { try { return (JSON.parse(a.questionIds) as string[]).map(idOfQ) } catch { return String(a.questionIds).split(',').map(idOfQ) } })(),
    })),
    users: users.length,
  }
  fs.writeFileSync(process.argv[2], JSON.stringify(snap))
  console.log(JSON.stringify({ lessons: snap.lessons, ticks: snap.ticks.length, progs: snap.progs.length, attempts: snap.attempts.length, users: snap.users }))
}
main()
