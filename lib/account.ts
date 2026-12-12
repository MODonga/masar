import type { PrismaClient } from './prisma'
import { expiryFor, hashToken, newToken, tokenState, type Purpose } from './tokens'

// The database side of the mailed links. Every flow that mails a link goes through issueToken and
// comes back through consumeToken, so "one use, then dead" is enforced in one place.

export async function issueToken(db: PrismaClient, userId: string, purpose: Purpose, now = new Date()) {
  // One live link per purpose: asking again replaces the older link instead of leaving several
  // working keys for the same account.
  await db.authToken.updateMany({ where: { userId, purpose, usedAt: null }, data: { usedAt: now } })
  const raw = newToken()
  await db.authToken.create({ data: { userId, purpose, tokenHash: hashToken(raw), expiresAt: expiryFor(purpose, now) } })
  return raw
}

// Read-only look, for the page that shows the form before the learner submits it. Opening a link
// must not spend it: mail scanners and previews fetch every URL in a message.
export async function peekToken(db: PrismaClient, raw: string, purpose: Purpose, now = new Date()) {
  const row = await db.authToken.findUnique({ where: { tokenHash: hashToken(raw) } })
  return { state: tokenState(row, purpose, now), userId: row?.userId ?? null }
}

export async function consumeToken(db: PrismaClient, raw: string, purpose: Purpose, now = new Date()) {
  if (!raw) return null
  const row = await db.authToken.findUnique({ where: { tokenHash: hashToken(raw) } })
  if (tokenState(row, purpose, now) !== 'valid' || !row) return null
  // The usedAt condition is part of the write, so two requests holding the same link cannot both win.
  const claim = await db.authToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: now } })
  return claim.count === 1 ? row.userId : null
}

export async function markEmailVerified(db: PrismaClient, userId: string, now = new Date()) {
  await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: now } })
}

// Returns null for an address that has no account, and the caller answers exactly as it does for
// one that has: the reset form must not become a way to learn who is registered here.
export async function startPasswordReset(db: PrismaClient, email: string) {
  const u = await db.user.findUnique({ where: { email: email.trim().toLowerCase() } })
  if (!u) return null
  return { userId: u.id, name: u.name, email: u.email, token: await issueToken(db, u.id, 'reset-password') }
}

export async function completePasswordReset(db: PrismaClient, raw: string, passwordHash: string) {
  const userId = await consumeToken(db, raw, 'reset-password')
  if (!userId) return null
  await db.user.update({ where: { id: userId }, data: { passwordHash } })
  // Every session that existed before the reset is gone: whoever had the account is out of it.
  await db.session.deleteMany({ where: { userId } })
  return userId
}

// Keeps the browser that is doing the change signed in and ends every other one.
export async function changePassword(db: PrismaClient, userId: string, passwordHash: string, keepSid: string) {
  await db.user.update({ where: { id: userId }, data: { passwordHash } })
  await db.session.deleteMany({ where: { userId, id: { not: keepSid } } })
}

// A new address is unconfirmed by definition, so the badge goes back to "مش متأكد" and the caller
// mails a fresh link to the new address.
export async function changeEmail(db: PrismaClient, userId: string, email: string) {
  await db.user.update({ where: { id: userId }, data: { email: email.trim().toLowerCase(), emailVerifiedAt: null } })
}

// The relation cascades drop sessions, tokens, enrollments and progress. The three tables below
// carry a plain userId string, so they are cleared here instead of being left behind.
export async function deleteAccount(db: PrismaClient, userId: string) {
  await db.topicTick.deleteMany({ where: { userId } })
  await db.quizAttempt.deleteMany({ where: { userId } })
  await db.user.delete({ where: { id: userId } })
}
