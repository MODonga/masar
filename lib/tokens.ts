// Email links carry a random token and the database keeps only its hash, so neither a copy of
// prisma/dev.db nor a log line can be turned back into a working link. The rules live here, pure,
// so they are unit-tested without a browser or a database: one use, the right purpose, inside its
// window.
import { createHash, randomBytes } from 'node:crypto'

export const PURPOSES = ['verify-email', 'reset-password'] as const
export type Purpose = (typeof PURPOSES)[number]

// A confirmation link can wait a day. A reset link is a key to the account, so it lives an hour.
export const TTL_MS: Record<Purpose, number> = {
  'verify-email': 24 * 60 * 60_000,
  'reset-password': 60 * 60_000,
}

export function newToken(): string { return randomBytes(32).toString('base64url') }

export function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex')
}

export function expiryFor(purpose: Purpose, now = new Date()): Date {
  return new Date(now.getTime() + TTL_MS[purpose])
}

export type TokenRow = { purpose: string; expiresAt: Date; usedAt: Date | null }
export type TokenState = 'valid' | 'used' | 'expired' | 'unknown' | 'wrong-purpose'

export function tokenState(row: TokenRow | null | undefined, purpose: Purpose, now = new Date()): TokenState {
  if (!row) return 'unknown'
  if (row.purpose !== purpose) return 'wrong-purpose'
  if (row.usedAt) return 'used'
  if (row.expiresAt.getTime() <= now.getTime()) return 'expired'
  return 'valid'
}
