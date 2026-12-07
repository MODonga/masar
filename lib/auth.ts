import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
// Session secret comes from env, never from the repo.
// In production a missing secret is a hard error: a public fallback would make every session forgeable.
const DEV_FALLBACK = 'dev-only-change-me-dev-only-change-me'
function secret(): Uint8Array {
  const s = process.env.SESSION_SECRET
  if (s && s.length >= 32) return new TextEncoder().encode(s)
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET is missing or shorter than 32 characters. Generate one with: openssl rand -hex 32')
  }
  return new TextEncoder().encode(DEV_FALLBACK)
}
export const hashPassword = (p: string) => bcrypt.hash(p, 10)
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h)
export type SessionRef = { userId: string; sid: string }
export async function signSession(userId: string, sid: string) {
  return new SignJWT({ sub: userId, sid }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('30d').sign(secret())
}
export async function readSession(token: string | undefined): Promise<SessionRef | null> {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secret())
    if (typeof payload.sub !== 'string' || typeof payload.sid !== 'string') return null
    return { userId: payload.sub, sid: payload.sid }
  } catch { return null }
}
export function validPassword(p: string) { return p.length >= 10 }
