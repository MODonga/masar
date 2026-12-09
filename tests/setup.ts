// Prisma 7 no longer reads .env by itself, and vitest does not either, so the test process loads it
// once here. The tests then open their own SQLite file, through lib/prisma.
import 'dotenv/config'
import { copyFileSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'

// One database per test file. The files run in parallel, and SQLite allows a single writer per file:
// when three of them shared prisma/dev.db, two writers waited on the same lock and the third failed
// with P1008 "database is locked" on a slow runner while passing on a fast one. Each worker now gets
// its own copy of the seeded database, so there is no shared lock to contend for, and the files stay
// parallel instead of being serialised to hide the problem.
const seeded = join(process.cwd(), 'prisma', 'dev.db')
if (existsSync(seeded)) {
  const worker = process.env.VITEST_POOL_ID || process.env.VITEST_WORKER_ID || '1'
  const own = `test-${process.pid}-${worker}.db`
  // Prisma resolves a relative SQLite path against the working directory, so the copy sits at the
  // repo root next to where the URL points.
  const target = join(process.cwd(), own)
  copyFileSync(seeded, target)
  process.env.DATABASE_URL = `file:./${own}`
  const clean = () => {
    for (const f of [target, `${target}-journal`, `${target}-wal`, `${target}-shm`]) {
      try { rmSync(f, { force: true }) } catch { /* the run is over; a leftover file is harmless */ }
    }
  }
  process.on('exit', clean)
}
