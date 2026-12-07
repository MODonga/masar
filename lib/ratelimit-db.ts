import type { PrismaClient } from '@prisma/client'
import type { AttemptStore } from './ratelimit'

// Login attempts live in SQLite so a restart does not hand an attacker a fresh budget.
export function prismaAttemptStore(db: PrismaClient): AttemptStore {
  return {
    count: (key, since) => db.loginAttempt.count({ where: { key, createdAt: { gte: since } } }),
    oldest: async (key, since) => {
      const row = await db.loginAttempt.findFirst({
        where: { key, createdAt: { gte: since } },
        orderBy: { createdAt: 'asc' },
        select: { createdAt: true },
      })
      return row?.createdAt ?? null
    },
    add: async (key, at) => { await db.loginAttempt.create({ data: { key, createdAt: at } }) },
    clear: async key => { await db.loginAttempt.deleteMany({ where: { key } }) },
    prune: async before => { await db.loginAttempt.deleteMany({ where: { createdAt: { lt: before } } }) },
  }
}
