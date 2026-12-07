import 'dotenv/config'
import { defineConfig } from 'prisma/config'

// Prisma 7 keeps CLI configuration here, not in schema.prisma, and no longer loads .env on its own.
// The fallback is the same file .env.example points at, so `prisma generate` still works on a fresh
// clone before anyone has copied .env.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx scripts/seed.ts' },
  datasource: { url: process.env.DATABASE_URL ?? 'file:./prisma/dev.db' },
})
