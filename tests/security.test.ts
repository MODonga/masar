import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { sessionValid } from '../lib/session-core'
import { setTopicDone, topicTicks } from '../lib/progress'
import { ref } from '../lib/security-log'
import { pickIp } from '../lib/ip'

const db = new PrismaClient()
let userId = '', trackId = '', phase1 = '', phase3 = '', groups: { items: unknown[] }[] = []

beforeAll(async () => {
  await db.user.deleteMany({ where: { email: 'sec@masar.local' } })
  const u = await db.user.create({ data: { email: 'sec@masar.local', name: 'S', passwordHash: 'x' } })
  userId = u.id
  const t = await db.track.findUniqueOrThrow({ where: { slug: 'backend' } }); trackId = t.id
  const p1 = await db.phase.findUniqueOrThrow({ where: { trackId_order: { trackId, order: 1 } } }); phase1 = p1.id
  groups = JSON.parse(p1.topics)
  const p3 = await db.phase.findUniqueOrThrow({ where: { trackId_order: { trackId, order: 3 } } }); phase3 = p3.id
  await db.enrollment.create({ data: { userId, trackId } })
})
afterAll(async () => { await db.user.deleteMany({ where: { email: 'sec@masar.local' } }) })

describe('session rows decide whether a cookie is still a session', () => {
  const later = new Date(Date.now() + 86_400_000)
  it('a live row for the same user is valid', () => {
    expect(sessionValid({ id: 's1', userId: 'u1', expiresAt: later }, 'u1')).toBe(true)
  })
  it('a deleted row is not a session any more (this is what logout does)', async () => {
    const row = await db.session.create({ data: { userId, expiresAt: later } })
    expect(sessionValid(await db.session.findUnique({ where: { id: row.id } }), userId)).toBe(true)
    await db.session.delete({ where: { id: row.id } })
    expect(sessionValid(await db.session.findUnique({ where: { id: row.id } }), userId)).toBe(false)
  })
  it('an expired row, or a row belonging to someone else, is refused', () => {
    expect(sessionValid({ id: 's2', userId: 'u1', expiresAt: new Date(Date.now() - 1000) }, 'u1')).toBe(false)
    expect(sessionValid({ id: 's3', userId: 'u2', expiresAt: later }, 'u1')).toBe(false)
    expect(sessionValid(null, 'u1')).toBe(false)
  })
})

describe('topic writes are idempotent and validated', () => {
  it('sending the same state twice leaves one tick, not two flips', async () => {
    await setTopicDone(db, userId, phase1, '0:0', true)
    await setTopicDone(db, userId, phase1, '0:0', true)
    expect(await topicTicks(db, userId, phase1)).toEqual(['0:0'])
    await setTopicDone(db, userId, phase1, '0:0', false)
    await setTopicDone(db, userId, phase1, '0:0', false)
    expect(await topicTicks(db, userId, phase1)).toEqual([])
  })
  it('a key that is not a real topic is refused instead of stored', async () => {
    const bad = ['9:9', '0:999', 'abc', '-1:0', '']
    for (const key of bad) await expect(setTopicDone(db, userId, phase1, key, true)).rejects.toThrow('BAD_TOPIC')
    expect(await topicTicks(db, userId, phase1)).toEqual([])
    expect(groups.length).toBeGreaterThan(0)
  })
  it('a locked phase is still refused before the key is even looked at', async () => {
    await expect(setTopicDone(db, userId, phase3, '0:0', true)).rejects.toThrow('PHASE_LOCKED')
  })
})

describe('the security log stores references, not values', () => {
  it('an email becomes a short hash and cannot be read back', () => {
    const h = ref('someone@example.com')
    expect(h).toHaveLength(12)
    expect(h).not.toContain('@')
    expect(ref('someone@example.com')).toBe(h)
    expect(ref('other@example.com')).not.toBe(h)
  })
})

describe('the ip bucket cannot be chosen by the client', () => {
  it('a forged header is ignored without a trusted proxy', () => {
    const forged = (n: string) => (n === 'x-forwarded-for' ? '1.2.3.4' : null)
    expect(pickIp(forged, false)).toBe('direct')
    expect(pickIp(forged, true)).toBe('1.2.3.4')
  })
})
