// Creates a demo learner with real progress so the authenticated pages can be screenshotted as a
// learner sees them. Writes the session cookie value to /tmp/cookie.txt for the screenshot driver.
import 'dotenv/config'
import fs from 'node:fs'
import { createPrisma } from './lib/prisma'
import { hashPassword, signSession } from './lib/auth'
async function main() {
  const db = createPrisma()
  const email = 'demo-shots@masar.local'
  await db.user.deleteMany({ where: { email } })
  const u = await db.user.create({ data: { email, name: 'محمد السيد ابو الحمد السيد', passwordHash: await hashPassword('demo-password-123') } })
  const t = await db.track.findFirstOrThrow({ where: { slug: 'backend' }, include: { phases: { orderBy: { order: 'asc' } } } })
  await db.enrollment.create({ data: { userId: u.id, trackId: t.id } })
  const p1 = t.phases[0]
  const groups = JSON.parse(p1.topics) as { items: unknown[] }[]
  const keys: string[] = []
  for (let gi = 0; gi < groups.length && keys.length < 5; gi++) for (let ii = 0; ii < groups[gi].items.length && keys.length < 5; ii++) keys.push(`${gi}:${ii}`)
  for (const key of keys) await db.topicTick.create({ data: { userId: u.id, phaseId: p1.id, key } })
  await db.quizAttempt.create({ data: { userId: u.id, phaseId: p1.id, score: 95, questionIds: '[]', answers: '[]', correct: 19, total: 20 } })
  const row = await db.session.create({ data: { userId: u.id, expiresAt: new Date(Date.now() + 86400000) } })
  const token = await signSession(u.id, row.id)
  fs.writeFileSync('/tmp/cookie.txt', token)
  console.log('demo user', u.id, 'track', t.slug, 'phases', t.phases.length, 'ticks', keys.length)
}
main()
