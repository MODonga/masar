import { createPrisma, type PrismaClient } from './prisma'
const g = globalThis as unknown as { db?: PrismaClient }
export const db = g.db ?? createPrisma()
if (process.env.NODE_ENV !== 'production') g.db = db
