import { describe, it, expect } from 'vitest'
import { signSession, readSession, hashPassword, verifyPassword, validPassword } from '../lib/auth'

describe('sessions', () => {
  it('a signed session round-trips and yields the user id', async () => {
    const token = await signSession('user-123', 'sid-123')
    expect(await readSession(token)).toEqual({ userId: 'user-123', sid: 'sid-123' })
  })
  it('a tampered or foreign token is rejected', async () => {
    const token = await signSession('user-123')
    const parts = token.split('.')
    const forged = [parts[0], Buffer.from(JSON.stringify({ sub: 'someone-else' })).toString('base64url'), parts[2]].join('.')
    expect(await readSession(forged)).toBeNull()
    expect(await readSession(token.slice(0, -2) + 'xx')).toBeNull()
    expect(await readSession('not-a-token')).toBeNull()
    expect(await readSession(undefined)).toBeNull()
  })
})

describe('passwords', () => {
  it('hashes with bcrypt and verifies, never storing the plain text', async () => {
    const hash = await hashPassword('a-long-password-1')
    expect(hash).not.toContain('a-long-password-1')
    expect(hash.startsWith('$2')).toBe(true)
    expect(await verifyPassword('a-long-password-1', hash)).toBe(true)
    expect(await verifyPassword('a-long-password-2', hash)).toBe(false)
  })
  it('requires at least 10 characters', () => {
    expect(validPassword('short')).toBe(false)
    expect(validPassword('123456789')).toBe(false)
    expect(validPassword('1234567890')).toBe(true)
  })
})
