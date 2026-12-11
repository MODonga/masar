import { createHash, randomBytes } from 'node:crypto'
import type { PrismaClient } from './prisma'

// Verification and password-reset links. The raw token exists only in the email; the database keeps
// its SHA-256, so a leaked backup cannot be replayed into a working link. One row per issue, spent on
// first use, and a fresh issue retires every older one of the same kind for that user.
export type TokenKind = 'verify' | 'reset'
const HOUR = 60 * 60 * 1000
export const TOKEN_TTL: Record<TokenKind, number> = { verify: 24 * HOUR, reset: 1 * HOUR }

const hash = (raw: string) => createHash('sha256').update(raw).digest('hex')

export async function issueToken(db: PrismaClient, userId: string, kind: TokenKind): Promise<string> {
  const raw = randomBytes(32).toString('base64url')
  await db.emailToken.updateMany({ where: { userId, kind, usedAt: null }, data: { usedAt: new Date() } })
  await db.emailToken.create({ data: { userId, kind, tokenHash: hash(raw), expiresAt: new Date(Date.now() + TOKEN_TTL[kind]) } })
  return raw
}

export async function consumeToken(db: PrismaClient, raw: string, kind: TokenKind) {
  if (!raw || raw.length < 20 || raw.length > 200) return null
  const row = await db.emailToken.findUnique({ where: { tokenHash: hash(raw) } })
  if (!row || row.kind !== kind || row.usedAt || row.expiresAt.getTime() < Date.now()) return null
  await db.emailToken.update({ where: { id: row.id }, data: { usedAt: new Date() } })
  return row
}
