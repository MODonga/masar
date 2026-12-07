import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from './db'
import { readSession, signSession } from './auth'
const NAME = 'masar_session'
export async function setSession(userId: string) {
  (await cookies()).set(NAME, await signSession(userId), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30 })
}
export async function clearSession() { (await cookies()).delete(NAME) }
export async function currentUser() {
  const id = await readSession((await cookies()).get(NAME)?.value)
  return id ? db.user.findUnique({ where: { id } }) : null
}
export async function requireUser() { const u = await currentUser(); if (!u) redirect('/login'); return u }
