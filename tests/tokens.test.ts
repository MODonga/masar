import { describe, it, expect } from 'vitest'
import { TTL_MS, expiryFor, hashToken, newToken, tokenState } from '../lib/tokens'

describe('the token in a mailed link', () => {
  it('is random, URL-safe, and long enough to guess-proof', () => {
    const a = newToken(), b = newToken()
    expect(a).not.toBe(b)
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/)
  })

  it('is stored as a hash that cannot be turned back into the link', () => {
    const raw = newToken()
    const stored = hashToken(raw)
    expect(stored).not.toBe(raw)
    expect(stored).toMatch(/^[0-9a-f]{64}$/)
    expect(hashToken(raw)).toBe(stored)
    expect(hashToken(newToken())).not.toBe(stored)
  })
})

describe('how long a link lives', () => {
  const now = new Date('2026-12-11T12:00:00Z')

  it('a confirmation link gets 24 hours, a reset link one hour', () => {
    expect(TTL_MS['verify-email']).toBe(24 * 60 * 60_000)
    expect(TTL_MS['reset-password']).toBe(60 * 60_000)
    expect(expiryFor('reset-password', now).toISOString()).toBe('2026-12-11T13:00:00.000Z')
    expect(expiryFor('verify-email', now).toISOString()).toBe('2026-12-12T12:00:00.000Z')
  })

  it('one use, the right purpose, inside the window', () => {
    const row = { purpose: 'reset-password', expiresAt: new Date(now.getTime() + 1000), usedAt: null }
    expect(tokenState(row, 'reset-password', now)).toBe('valid')
    expect(tokenState(row, 'verify-email', now)).toBe('wrong-purpose')
    expect(tokenState({ ...row, usedAt: now }, 'reset-password', now)).toBe('used')
    expect(tokenState({ ...row, expiresAt: new Date(now.getTime() - 1) }, 'reset-password', now)).toBe('expired')
    expect(tokenState(null, 'reset-password', now)).toBe('unknown')
  })
})
