// Load content/*.json into the database.
//
// This used to delete every content table and every quiz attempt first, which meant a content
// update on a live database wiped learner progress. It now delegates to lib/content-sync.ts,
// which upserts content and never writes to User, Session, Enrollment, PhaseProgress,
// TopicTick or QuizAttempt. Safe to run on a fresh database and on a live one.
import 'dotenv/config'
import { createPrisma } from '../lib/prisma'
import { syncContent } from '../lib/content-sync'

const db = createPrisma()
async function main() {
  const counts = await syncContent(db)
  console.log('content seeded', JSON.stringify(counts))
}
main().finally(() => db.$disconnect())
