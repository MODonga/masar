import { describe, it, expect, beforeAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { gradePhaseTest, saveRepoUrl, trackState, drawnQuestions, setTopicDone, topicTicks } from '../lib/progress'

// Two learners on the same track, same phase. Everything below goes through the same functions the
// server actions call, so this is the real path, not a mock.
const db = new PrismaClient()
let a = '', b = '', trackId = '', phase1 = ''

beforeAll(async () => {
  await db.user.deleteMany({ where: { email: { in: ['iso-a@masar.local', 'iso-b@masar.local'] } } })
  const ua = await db.user.create({ data: { email: 'iso-a@masar.local', name: 'A', passwordHash: 'x' } })
  const ub = await db.user.create({ data: { email: 'iso-b@masar.local', name: 'B', passwordHash: 'x' } })
  a = ua.id; b = ub.id
  const t = await db.track.findUniqueOrThrow({ where: { slug: 'backend' } }); trackId = t.id
  const p = await db.phase.findUniqueOrThrow({ where: { trackId_order: { trackId, order: 1 } } }); phase1 = p.id
  await db.enrollment.createMany({ data: [{ userId: a, trackId }, { userId: b, trackId }] })
})

describe('isolation between two learners', () => {
  it('A works on phase 1', async () => {
    await setTopicDone(db, a, phase1, '0:0', true)
    await saveRepoUrl(db, a, phase1, 'https://github.com/a/repo')
    const { drawn } = await drawnQuestions(db, a, phase1)
    const r = await gradePhaseTest(db, a, phase1, drawn.map(q => q.id), drawn.map(q => q.correctIndex))
    expect(r.score).toBe(100)
  })

  it('B reads none of it: no progress row, no attempts, nothing passed', async () => {
    const row = await db.phaseProgress.findUnique({ where: { userId_phaseId: { userId: b, phaseId: phase1 } } })
    expect(row).toBeNull()
    expect(await db.quizAttempt.count({ where: { userId: b, phaseId: phase1 } })).toBe(0)
    const st = await trackState(db, b, trackId)
    expect(st.percent).toBe(0)
    expect(st.passedOrders).toEqual([])
    expect(st.open).toEqual([1])
  })

  it('B writing the same phase leaves A untouched', async () => {
    await saveRepoUrl(db, b, phase1, 'https://github.com/b/repo')
    await setTopicDone(db, b, phase1, '0:1', true)
    const rowA = await db.phaseProgress.findUniqueOrThrow({ where: { userId_phaseId: { userId: a, phaseId: phase1 } } })
    expect(rowA.repoUrl).toBe('https://github.com/a/repo')
    expect(await topicTicks(db, a, phase1)).toEqual(['0:0'])
    const rowB = await db.phaseProgress.findUniqueOrThrow({ where: { userId_phaseId: { userId: b, phaseId: phase1 } } })
    expect(rowB.repoUrl).toBe('https://github.com/b/repo')
    expect(await topicTicks(db, b, phase1)).toEqual(['0:1'])
    expect(await db.quizAttempt.count({ where: { userId: a, phaseId: phase1 } })).toBe(1)
    expect(await db.quizAttempt.count({ where: { userId: b, phaseId: phase1 } })).toBe(0)
  })

  it('A cannot be reached through B: the composite key needs the owner id', async () => {
    // There is no API that takes a user id from the browser; the only way in is (session user, phase).
    // So the strongest data-level proof is that B's id never resolves A's row.
    const viaB = await db.phaseProgress.findUnique({ where: { userId_phaseId: { userId: b, phaseId: phase1 } } })
    expect(viaB?.repoUrl).toBe('https://github.com/b/repo')
    const viaA = await db.phaseProgress.findUniqueOrThrow({ where: { userId_phaseId: { userId: a, phaseId: phase1 } } })
    expect(viaA.repoUrl).toBe('https://github.com/a/repo')
  })
})
