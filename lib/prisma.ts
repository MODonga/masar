import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from './generated/prisma/client'

// Prisma 7 builds its client around a driver adapter, so the connection string is decided here and
// nowhere else. The runtime singleton, the seed script and the tests all come through this function,
// which is what stops one of them quietly pointing at a different database file.
export function createPrisma(url = process.env.DATABASE_URL ?? 'file:./prisma/dev.db') {
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) })
}

export type { PrismaClient }
