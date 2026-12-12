import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from './db'
import { readSession, signSession } from './auth'
import { sessionValid } from './session-core'
const NAME = 'masar_session'
const DAY = 60 * 60 * 24
export const SESSION_DAYS = 30

// The cookie only points at a row in the database. Logout deletes that row, so the same token is
// dead everywhere at once, and a session that is not in the table is not a session.
export async function setSession(userId: string, ip = '') {
  const expiresAt = new Date(Date.now() + SESSION_DAYS * DAY * 1000)
  const row = await db.session.create({ data: { userId, expiresAt, ip } })
  ;(await cookies()).set(NAME, await signSession(userId, row.id), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_DAYS * DAY,
  })
}
export async function clearSession() {
  const jar = await cookies()
  const ref = await readSession(jar.get(NAME)?.value)
  if (ref) await db.session.deleteMany({ where: { id: ref.sid, userId: ref.userId } })
  jar.delete(NAME)
}
// The id of this browser's session row: a password change keeps this one and ends the others.
export async function currentSid() {
  const ref = await readSession((await cookies()).get(NAME)?.value)
  return ref?.sid ?? null
}
export async function currentUser() {
  const ref = await readSession((await cookies()).get(NAME)?.value)
  if (!ref) return null
  const row = await db.session.findUnique({ where: { id: ref.sid } })
  if (!sessionValid(row, ref.userId)) return null
  return db.user.findUnique({ where: { id: ref.userId } })
}
export async function requireUser() { const u = await currentUser(); if (!u) redirect('/login'); return u }
