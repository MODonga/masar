import { describe, it, expect } from 'vitest'
import { createPrisma } from '../lib/prisma'
import { issueToken, consumeToken } from '../lib/email-tokens'

// The one-time link is the whole recovery path, so its four properties are tested directly: it
// works once, it is stored as a hash, a new issue retires the old one, and it expires.
async function user(db: ReturnType<typeof createPrisma>) {
  return db.user.create({ data: { email: `tok-${Date.now()}-${Math.random()}@masar.local`, name: 'ت', passwordHash: 'x' } })
}

describe('email tokens', () => {
  it('a token is spent on first use and cannot be replayed', async () => {
    const db = createPrisma()
    const u = await user(db)
    const raw = await issueToken(db, u.id, 'reset')
    expect(await consumeToken(db, raw, 'reset')).not.toBeNull()
    expect(await consumeToken(db, raw, 'reset')).toBeNull()
    await db.$disconnect()
  })

  it('only the hash is stored, never the token itself', async () => {
    const db = createPrisma()
    const u = await user(db)
    const raw = await issueToken(db, u.id, 'verify')
    const rows = await db.emailToken.findMany({ where: { userId: u.id } })
    expect(rows).toHaveLength(1)
    expect(rows[0].tokenHash).not.toBe(raw)
    expect(rows[0].tokenHash).toMatch(/^[0-9a-f]{64}$/)
    await db.$disconnect()
  })

  it('a fresh token retires the previous one of the same kind', async () => {
    const db = createPrisma()
    const u = await user(db)
    const first = await issueToken(db, u.id, 'verify')
    const second = await issueToken(db, u.id, 'verify')
    expect(await consumeToken(db, first, 'verify')).toBeNull()
    expect(await consumeToken(db, second, 'verify')).not.toBeNull()
    await db.$disconnect()
  })

  it('a token of one kind does not work as the other, and an expired one is refused', async () => {
    const db = createPrisma()
    const u = await user(db)
    const verify = await issueToken(db, u.id, 'verify')
    expect(await consumeToken(db, verify, 'reset')).toBeNull()
    const raw = await issueToken(db, u.id, 'reset')
    await db.emailToken.updateMany({ where: { userId: u.id, kind: 'reset' }, data: { expiresAt: new Date(Date.now() - 1000) } })
    expect(await consumeToken(db, raw, 'reset')).toBeNull()
    expect(await consumeToken(db, 'too-short', 'reset')).toBeNull()
    await db.$disconnect()
  })
})
