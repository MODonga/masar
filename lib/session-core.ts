// The rule that decides whether a cookie still names a live session. Pure, so it is unit-tested
// without a browser: a session exists only while its row exists and has not expired.
export type SessionRow = { id: string; userId: string; expiresAt: Date }

export function sessionValid(row: SessionRow | null | undefined, userId: string, now = new Date()) {
  return !!row && row.userId === userId && row.expiresAt.getTime() > now.getTime()
}
