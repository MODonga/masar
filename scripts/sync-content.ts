// Refresh content on a live database without touching learners. Same work as scripts/seed.ts,
// plus an optional --remap for a phase whose topics moved:
//   npx tsx scripts/sync-content.ts
//   npx tsx scripts/sync-content.ts --remap web 2 0,1,2,...,33
// The permutation is the one scripts/reorder-all.mjs applied: it rewrites the positional
// "groupIdx:itemIdx" keys stored by TopicTick and PhaseProgress.topicsDone.
import 'dotenv/config'
import { createPrisma } from '../lib/prisma'
import { syncContent, type Remap } from '../lib/content-sync'

const db = createPrisma()
const args = process.argv.slice(2)
let remap: Remap | null = null
if (args[0] === '--remap') {
  const newIndexAt: Record<number, number> = {}
  args[3].split(',').map(Number).forEach((old, pos) => { newIndexAt[old] = pos })
  remap = { track: args[1], phase: Number(args[2]), newIndexAt }
}
async function main() {
  const counts = await syncContent(db, { remap })
  console.log('content synced', JSON.stringify(counts))
}
main().finally(() => db.$disconnect())
