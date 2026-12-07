import { PrismaClient } from '@prisma/client'
import { passed, unlockedOrders, trackPercent, scoreOf, drawQuestions, TEST_SIZE } from './grading'

export async function trackState(db: PrismaClient, userId: string, trackId: string) {
  const phases = await db.phase.findMany({ where: { trackId }, orderBy: { order: 'asc' } })
  const attempts = await db.quizAttempt.findMany({ where: { userId, phaseId: { in: phases.map(p => p.id) } }, orderBy: { score: 'desc' } })
  const best = new Map<string, number>()
  for (const a of attempts) if (!best.has(a.phaseId)) best.set(a.phaseId, a.score)
  const passedOrders = phases.filter(p => passed(best.get(p.id))).map(p => p.order)
  const open = unlockedOrders(passedOrders, phases.length)
  return { percent: trackPercent(passedOrders.length, phases.length), passedOrders, open, current: open[open.length - 1] ?? 1, best }
}

async function phaseWithTrack(db: PrismaClient, phaseId: string) {
  return db.phase.findUniqueOrThrow({ where: { id: phaseId }, include: { track: true } })
}

// A learner only ever touches a track they joined. Every per-phase read and write below goes
// through this, so a phase id from the browser cannot reach a track the session never joined.
async function requireEnrolled(db: PrismaClient, userId: string, trackId: string) {
  const e = await db.enrollment.findUnique({ where: { userId_trackId: { userId, trackId } } })
  if (!e) throw new Error('NOT_ENROLLED')
}

async function requireOpen(db: PrismaClient, userId: string, phase: { id: string; order: number; trackId: string }) {
  const st = await trackState(db, userId, phase.trackId)
  if (!st.open.includes(phase.order)) throw new Error('PHASE_LOCKED')
  return st
}

// The one place that decides which questions a phase test shows. The page and the grading
// action both call it, so the server can re-derive the set instead of trusting the browser.
export async function drawnQuestions(db: PrismaClient, userId: string, phaseId: string) {
  const phase = await phaseWithTrack(db, phaseId)
  const attempts = await db.quizAttempt.count({ where: { userId, phaseId } })
  const pool = await db.question.findMany({ where: { phaseKey: `${phase.track.slug}/${phase.order}` } })
  return { phase, drawn: drawQuestions(pool, TEST_SIZE, `${userId}:${phaseId}:${attempts}`) }
}

export async function saveRepoUrl(db: PrismaClient, userId: string, phaseId: string, repoUrl: string) {
  const phase = await phaseWithTrack(db, phaseId)
  await requireEnrolled(db, userId, phase.trackId)
  await requireOpen(db, userId, phase)
  return db.phaseProgress.upsert({
    where: { userId_phaseId: { userId, phaseId } },
    create: { userId, phaseId, repoUrl }, update: { repoUrl },
  })
}

// Idempotent by design: the browser sends the state it wants, not a request to flip, and the
// tick is its own row. A double-submitted form writes the same row twice, and two requests
// cannot overwrite each other's ticks the way a single JSON column could.
export async function setTopicDone(db: PrismaClient, userId: string, phaseId: string, key: string, done: boolean) {
  const phase = await phaseWithTrack(db, phaseId)
  await requireEnrolled(db, userId, phase.trackId)
  await requireOpen(db, userId, phase)
  const groups = JSON.parse(phase.topics) as { items?: unknown[] }[]
  const [gi, ii] = key.split(':').map(Number)
  const items = Number.isInteger(gi) && groups[gi]?.items
  if (!items || !Number.isInteger(ii) || ii < 0 || ii >= (groups[gi].items as unknown[]).length) throw new Error('BAD_TOPIC')
  if (done) await db.topicTick.upsert({ where: { userId_phaseId_key: { userId, phaseId, key } }, create: { userId, phaseId, key }, update: {} })
  else await db.topicTick.deleteMany({ where: { userId, phaseId, key } })
  return topicTicks(db, userId, phaseId)
}

export async function topicTicks(db: PrismaClient, userId: string, phaseId: string) {
  const rows = await db.topicTick.findMany({ where: { userId, phaseId }, select: { key: true }, orderBy: { key: 'asc' } })
  return rows.map(r => r.key)
}

// Grades a submitted phase test and stores the attempt. Correct answers never leave the server,
// and the question set is re-derived here: `submittedIds` must be exactly the drawn set.
export async function gradePhaseTest(db: PrismaClient, userId: string, phaseId: string, submittedIds: string[], answers: number[]) {
  const phase = await phaseWithTrack(db, phaseId)
  await requireEnrolled(db, userId, phase.trackId)
  await requireOpen(db, userId, phase)
  const { drawn } = await drawnQuestions(db, userId, phaseId)
  const drawnIds = drawn.map(q => q.id)
  const submitted = new Set(submittedIds)
  const sameSet = submittedIds.length === drawnIds.length && submitted.size === drawnIds.length && drawnIds.every(id => submitted.has(id))
  if (!sameSet) throw new Error('QUESTIONS_MISMATCH')
  const answerOf = new Map(submittedIds.map((id, i) => [id, answers[i]]))
  const stored = drawnIds.map(id => answerOf.get(id) ?? -1)
  const correct = drawn.reduce((n, q) => n + (answerOf.get(q.id) === q.correctIndex ? 1 : 0), 0)
  const total = drawnIds.length
  const score = scoreOf(correct, total)
  await db.quizAttempt.create({ data: { userId, phaseId, questionIds: JSON.stringify(drawnIds), answers: JSON.stringify(stored), correct, total, score } })
  return { correct, total, score }
}
