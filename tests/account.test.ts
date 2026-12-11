import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createPrisma } from '../lib/prisma'
import { hashToken } from '../lib/tokens'
import {
  issueToken, peekToken, consumeToken, markEmailVerified,
  startPasswordReset, completePasswordReset, changePassword, changeEmail, deleteAccount,
} from '../lib/account'

// Every test below goes through the same functions the server actions call, on a real database:
// this is the path a learner's link takes, not a mock of it.
const db = createPrisma()
const EMAILS = ['link-a@masar.local', 'link-b@masar.local']
let a = ''

beforeAll(async () => {
  await db.user.deleteMany({ where: { email: { in: EMAILS } } })
  const u = await db.user.create({ data: { email: EMAILS[0], name: 'أحمد', passwordHash: 'hash-old' } })
  a = u.id
})
afterAll(async () => { await db.user.deleteMany({ where: { email: { in: EMAILS } } }) })

describe('the link row', () => {
  it('stores a hash, never the token that was mailed', async () => {
    const raw = await issueToken(db, a, 'verify-email')
    const rows = await db.authToken.findMany({ where: { userId: a, purpose: 'verify-email' } })
    expect(rows).toHaveLength(1)
    expect(rows[0].tokenHash).toBe(hashToken(raw))
    expect(rows[0].tokenHash).not.toBe(raw)
    expect(rows[0].usedAt).toBeNull()
  })

  it('works once and is dead the second time', async () => {
    const raw = await issueToken(db, a, 'verify-email')
    expect((await peekToken(db, raw, 'verify-email')).state).toBe('valid')
    expect(await consumeToken(db, raw, 'verify-email')).toBe(a)
    expect((await peekToken(db, raw, 'verify-email')).state).toBe('used')
    expect(await consumeToken(db, raw, 'verify-email')).toBeNull()
  })

  it('a reset link cannot confirm an address, and the other way round', async () => {
    const raw = await issueToken(db, a, 'reset-password')
    expect((await peekToken(db, raw, 'verify-email')).state).toBe('wrong-purpose')
    expect(await consumeToken(db, raw, 'verify-email')).toBeNull()
    expect(await consumeToken(db, raw, 'reset-password')).toBe(a)
  })

  it('an expired link is refused even if nobody used it', async () => {
    const raw = await issueToken(db, a, 'reset-password')
    const row = await db.authToken.findUniqueOrThrow({ where: { tokenHash: hashToken(raw) } })
    await db.authToken.update({ where: { id: row.id }, data: { expiresAt: new Date(Date.now() - 1000) } })
    expect((await peekToken(db, raw, 'reset-password')).state).toBe('expired')
    expect(await consumeToken(db, raw, 'reset-password')).toBeNull()
  })

  it('asking again replaces the older link instead of leaving two working keys', async () => {
    const first = await issueToken(db, a, 'verify-email')
    const second = await issueToken(db, a, 'verify-email')
    expect(await consumeToken(db, first, 'verify-email')).toBeNull()
    expect(await consumeToken(db, second, 'verify-email')).toBe(a)
  })
})

describe('confirming an address', () => {
  it('marks the user verified and keeps the account usable', async () => {
    const raw = await issueToken(db, a, 'verify-email')
    const userId = await consumeToken(db, raw, 'verify-email')
    await markEmailVerified(db, userId!)
    const u = await db.user.findUniqueOrThrow({ where: { id: a } })
    expect(u.emailVerifiedAt).toBeInstanceOf(Date)
  })

  it('a changed address goes back to unconfirmed, so the badge tells the truth', async () => {
    await changeEmail(db, a, EMAILS[1])
    const u = await db.user.findUniqueOrThrow({ where: { id: a } })
    expect(u.email).toBe(EMAILS[1])
    expect(u.emailVerifiedAt).toBeNull()
    await changeEmail(db, a, EMAILS[0])
  })
})

describe('resetting a password', () => {
  it('an address with no account gets no token', async () => {
    expect(await startPasswordReset(db, 'nobody-here@masar.local')).toBeNull()
  })

  it('changes the hash, ends every session, and cannot be replayed', async () => {
    await db.session.deleteMany({ where: { userId: a } })
    await db.session.create({ data: { userId: a, expiresAt: new Date(Date.now() + 86_400_000), ip: 'x' } })
    await db.session.create({ data: { userId: a, expiresAt: new Date(Date.now() + 86_400_000), ip: 'y' } })
    const started = await startPasswordReset(db, EMAILS[0])
    expect(started?.token).toBeTruthy()

    const userId = await completePasswordReset(db, started!.token, 'hash-new')
    expect(userId).toBe(a)
    expect((await db.user.findUniqueOrThrow({ where: { id: a } })).passwordHash).toBe('hash-new')
    expect(await db.session.count({ where: { userId: a } })).toBe(0)
    expect(await completePasswordReset(db, started!.token, 'hash-again')).toBeNull()
  })

  it('a changed password keeps this browser and ends the others', async () => {
    const here = await db.session.create({ data: { userId: a, expiresAt: new Date(Date.now() + 86_400_000) } })
    const elsewhere = await db.session.create({ data: { userId: a, expiresAt: new Date(Date.now() + 86_400_000) } })
    await changePassword(db, a, 'hash-newer', here.id)
    expect(await db.session.findUnique({ where: { id: here.id } })).not.toBeNull()
    expect(await db.session.findUnique({ where: { id: elsewhere.id } })).toBeNull()
    await db.session.deleteMany({ where: { userId: a } })
  })
})

describe('deleting the account', () => {
  it('removes the user, its sessions, its links and its progress rows', async () => {
    const t = await db.track.findUniqueOrThrow({ where: { slug: 'backend' } })
    const phase = await db.phase.findUniqueOrThrow({ where: { trackId_order: { trackId: t.id, order: 1 } } })
    await db.topicTick.create({ data: { userId: a, phaseId: phase.id, key: '0:0' } })
    await db.session.create({ data: { userId: a, expiresAt: new Date(Date.now() + 86_400_000) } })
    await issueToken(db, a, 'verify-email')

    await deleteAccount(db, a)

    expect(await db.user.findUnique({ where: { id: a } })).toBeNull()
    expect(await db.session.count({ where: { userId: a } })).toBe(0)
    expect(await db.authToken.count({ where: { userId: a } })).toBe(0)
    expect(await db.topicTick.count({ where: { userId: a } })).toBe(0)
  })
})
