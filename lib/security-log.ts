import type { PrismaClient } from '@prisma/client'
import { createHash } from 'node:crypto'

// A log line is an identifier, never a value: no email, no password, no token, no body.
export function ref(value: string) {
  return createHash('sha256').update(value).digest('hex').slice(0, 12)
}

export async function logSecurityEvent(db: PrismaClient, kind: string, detail = '', ip = '') {
  try { await db.securityEvent.create({ data: { kind, detail: detail.slice(0, 200), ip: ip.slice(0, 60) } }) }
  catch { /* logging must never break the request it describes */ }
}
