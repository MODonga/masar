import { PrismaClient } from '@prisma/client'
import { passed, unlockedOrders, trackPercent, scoreOf } from './grading'

export async function trackState(db: PrismaClient, userId: string, trackId: string) {
  const phases = await db.phase.findMany({ where: { trackId }, orderBy: { order: 'asc' } })
  const attempts = await db.quizAttempt.findMany({ where: { userId, phaseId: { in: phases.map(p => p.id) } }, orderBy: { score: 'desc' } })
  const best = new Map<string, number>()
  for (const a of attempts) if (!best.has(a.phaseId)) best.set(a.phaseId, a.score)
  const passedOrders = phases.filter(p => passed(best.get(p.id))).map(p => p.order)
  const open = unlockedOrders(passedOrders, phases.length)
  return { percent: trackPercent(passedOrders.length, phases.length), passedOrders, open, current: open[open.length - 1] ?? 1, best }
}

export async function saveRepoUrl(db: PrismaClient, userId: string, phaseId: string, repoUrl: string) {
  const phase = await db.phase.findUniqueOrThrow({ where: { id: phaseId } })
  const st = await trackState(db, userId, phase.trackId)
  if (!st.open.includes(phase.order)) throw new Error('PHASE_LOCKED')
  return db.phaseProgress.upsert({
    where: { userId_phaseId: { userId, phaseId } },
    create: { userId, phaseId, repoUrl }, update: { repoUrl },
  })
}

// Grades a submitted phase test and stores the attempt. Correct answers never leave the server.
export async function gradePhaseTest(db: PrismaClient, userId: string, phaseId: string, questionIds: string[], answers: number[]) {
  const phase = await db.phase.findUniqueOrThrow({ where: { id: phaseId } })
  const st = await trackState(db, userId, phase.trackId)
  if (!st.open.includes(phase.order)) throw new Error('PHASE_LOCKED')
  const qs = await db.question.findMany({ where: { id: { in: questionIds } } })
  const byId = new Map(qs.map(q => [q.id, q]))
  let correct = 0
  questionIds.forEach((id, i) => { const q = byId.get(id); if (q && answers[i] === q.correctIndex) correct++ })
  const total = questionIds.length
  const score = scoreOf(correct, total)
  await db.quizAttempt.create({ data: { userId, phaseId, questionIds: JSON.stringify(questionIds), answers: JSON.stringify(answers), correct, total, score } })
  return { correct, total, score }
}
