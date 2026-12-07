import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
// Session secret comes from env, never from the repo. Dev fallback is only for local tests.
const secret = () => new TextEncoder().encode(process.env.SESSION_SECRET ?? 'dev-only-change-me-dev-only-change-me')
export const hashPassword = (p: string) => bcrypt.hash(p, 10)
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h)
export async function signSession(userId: string) {
  return new SignJWT({ sub: userId }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('30d').sign(secret())
}
export async function readSession(token: string | undefined): Promise<string | null> {
  if (!token) return null
  try { const { payload } = await jwtVerify(token, secret()); return typeof payload.sub === 'string' ? payload.sub : null } catch { return null }
}
export function validPassword(p: string) { return p.length >= 10 }
