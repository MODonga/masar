// Prisma 7 no longer reads .env by itself, and vitest does not either, so the test process loads it
// once here. The tests then open the same SQLite file the app uses, through lib/prisma.
import 'dotenv/config'
