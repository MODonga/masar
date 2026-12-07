import { describe, it, expect, beforeAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { gradePhaseTest, saveRepoUrl, trackState } from '../lib/progress'
import { hashPassword, verifyPassword, signSession, readSession } from '../lib/auth'
const db = new PrismaClient()
let userId = '', trackId = '', phases: { id: string; order: number }[] = []
let p1Questions: string[] = []
beforeAll(async () => {
  await db.user.deleteMany({ where: { email: 'test@masar.local' } })
  const u = await db.user.create({ data: { email: 'test@masar.local', name: 'T', passwordHash: await hashPassword('correct-horse-1') } })
  userId = u.id
  const t = await db.track.findUniqueOrThrow({ where: { slug: 'backend' } }); trackId = t.id
  phases = await db.phase.findMany({ where: { trackId }, orderBy: { order: 'asc' } })
  const qs = await db.question.findMany({ where: { phaseKey: 'backend/1' }, orderBy: { id: 'asc' } })
  p1Questions = qs.slice(0, 20).map(q => q.id)
})
async function answers(ids: string[], right: number) {
  const qs = await db.question.findMany({ where: { id: { in: ids } } })
  const byId = new Map(qs.map(q => [q.id, q]))
  return ids.map((id, i) => {
    const c = byId.get(id) ? byId.get(id)!.correctIndex : 0
    return i < right ? c : (c + 1) % 4
  })
}
describe('progress', () => {
  it('phase 2 is locked at the start', async () => {
    await expect(gradePhaseTest(db, userId, phases[1].id, p1Questions, p1Questions.map(() => 0))).rejects.toThrow('PHASE_LOCKED')
    await expect(saveRepoUrl(db, userId, phases[1].id, 'https://github.com/x/y')).rejects.toThrow('PHASE_LOCKED')
  })
  it('a failed test does not unlock the next phase', async () => {
    const r = await gradePhaseTest(db, userId, phases[0].id, p1Questions, await answers(p1Questions, 17))
    expect(r.score).toBe(85)
    expect((await trackState(db, userId, trackId)).open).toEqual([1])
  })
  it('90 percent unlocks phase 2', async () => {
    const r = await gradePhaseTest(db, userId, phases[0].id, p1Questions, await answers(p1Questions, 18))
    expect(r.score).toBe(90)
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
})
describe('auth', () => {
  it('hashes and verifies', async () => { const h = await hashPassword('abc'); expect(await verifyPassword('abc', h)).toBe(true); expect(await verifyPassword('x', h)).toBe(false) })
  it('session round trip and tamper', async () => { const t = await signSession('u1'); expect(await readSession(t)).toBe('u1'); expect(await readSession(t + 'x')).toBeNull(); expect(await readSession(undefined)).toBeNull() })
})
