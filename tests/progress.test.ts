import { describe, it, expect, beforeAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { gradePhaseTest, saveRepoUrl, trackState, drawnQuestions, setTopicDone } from '../lib/progress'
import { hashPassword, verifyPassword, signSession, readSession } from '../lib/auth'
import { pickIp } from '../lib/ip'

const db = new PrismaClient()
let userId = '', trackId = '', phases: { id: string; order: number }[] = []

beforeAll(async () => {
  await db.user.deleteMany({ where: { email: 'test@masar.local' } })
  const u = await db.user.create({ data: { email: 'test@masar.local', name: 'T', passwordHash: await hashPassword('correct-horse-1') } })
  userId = u.id
  const t = await db.track.findUniqueOrThrow({ where: { slug: 'backend' } }); trackId = t.id
  phases = await db.phase.findMany({ where: { trackId }, orderBy: { order: 'asc' } })
  await db.enrollment.create({ data: { userId, trackId } })
})

// The server decides the question set, and its seed includes the attempt count, so each
// submission asks the server which questions it would show right now.
async function attempt(right: number, phaseId = phases[0].id) {
  const { drawn } = await drawnQuestions(db, userId, phaseId)
  const ids = drawn.map(q => q.id)
  const answers = drawn.map((q, i) => (i < right ? q.correctIndex : (q.correctIndex + 1) % 4))
  return { ids, answers }
}

describe('progress', () => {
  it('phase 2 is locked at the start', async () => {
    const a = await attempt(20, phases[1].id)
    await expect(gradePhaseTest(db, userId, phases[1].id, a.ids, a.answers)).rejects.toThrow('PHASE_LOCKED')
    await expect(saveRepoUrl(db, userId, phases[1].id, 'https://github.com/x/y')).rejects.toThrow('PHASE_LOCKED')
  })
  it('a failed test does not unlock the next phase', async () => {
    const a = await attempt(17)
    const r = await gradePhaseTest(db, userId, phases[0].id, a.ids, a.answers)
    expect(r.score).toBe(85)
    expect((await trackState(db, userId, trackId)).open).toEqual([1])
  })
  it('a topic tick in a locked phase is refused', async () => {
    await expect(setTopicDone(db, userId, phases[2].id, '0:0', true)).rejects.toThrow('PHASE_LOCKED')
  })
  it('90 percent unlocks phase 2', async () => {
    const a = await attempt(18)
    const r = await gradePhaseTest(db, userId, phases[0].id, a.ids, a.answers)
    expect(r.score).toBe(90)
    expect(r.total).toBe(20)
    const st = await trackState(db, userId, trackId)
    expect(st.open).toEqual([1, 2])
    expect(st.percent).toBe(Math.round(100 / phases.length))
  })
  it('the repo link saves and never affects unlocking', async () => {
    await saveRepoUrl(db, userId, phases[0].id, 'https://github.com/example/phase1')
    const row = await db.phaseProgress.findUniqueOrThrow({ where: { userId_phaseId: { userId, phaseId: phases[0].id } } })
    expect(row.repoUrl).toBe('https://github.com/example/phase1')
    expect((await trackState(db, userId, trackId)).open).toEqual([1, 2])
  })
  it('refuses a submission that carries a different question set', async () => {
    const { drawn } = await drawnQuestions(db, userId, phases[1].id)
    const one = [drawn[0].id]
    await expect(gradePhaseTest(db, userId, phases[1].id, one, [drawn[0].correctIndex])).rejects.toThrow('QUESTIONS_MISMATCH')
    const ids = drawn.map(q => q.id)
    await expect(gradePhaseTest(db, userId, phases[1].id, ids.slice(0, -1), ids.slice(0, -1).map(() => 0))).rejects.toThrow('QUESTIONS_MISMATCH')
    await expect(gradePhaseTest(db, userId, phases[1].id, [...ids, 'fake-id'], [...ids.map(() => 0), 0])).rejects.toThrow('QUESTIONS_MISMATCH')
  })
  it('refuses grading for a track the learner never joined', async () => {
    await db.user.deleteMany({ where: { email: 'stranger@masar.local' } })
    const s = await db.user.create({ data: { email: 'stranger@masar.local', name: 'S', passwordHash: 'x' } })
    const { drawn } = await drawnQuestions(db, s.id, phases[0].id)
    await expect(gradePhaseTest(db, s.id, phases[0].id, drawn.map(q => q.id), drawn.map(() => 0))).rejects.toThrow('NOT_ENROLLED')
  })
})

describe('auth', () => {
  it('hashes and verifies', async () => { const h = await hashPassword('abc'); expect(await verifyPassword('abc', h)).toBe(true); expect(await verifyPassword('x', h)).toBe(false) })
  it('session round trip and tamper', async () => {
    const t = await signSession('u1', 'sid-1')
    expect(await readSession(t)).toEqual({ userId: 'u1', sid: 'sid-1' })
    expect(await readSession(t + 'x')).toBeNull()
    expect(await readSession(undefined)).toBeNull()
    const other = await signSession('u1', 'sid-2')
    expect(await readSession(other)).toEqual({ userId: 'u1', sid: 'sid-2' })
  })
})

describe('sign-in ip', () => {
  const h = (name: string) => (name === 'x-forwarded-for' ? '203.0.113.9, 10.0.0.1' : name === 'x-real-ip' ? '198.51.100.7' : null)
  it('ignores the client header when no trusted proxy is configured', () => {
    expect(pickIp(h, false)).toBe('direct')
  })
  it('reads the first forwarded address only behind a trusted proxy', () => {
    expect(pickIp(h, true)).toBe('203.0.113.9')
    expect(pickIp(name => (name === 'x-real-ip' ? '198.51.100.7' : null), true)).toBe('198.51.100.7')
    expect(pickIp(() => null, true)).toBe('direct')
  })
})
