// Refresh the content tables on a live database without touching learners.
//
// `scripts/seed.ts` is for a fresh database: it deletes quiz attempts and every content table
// before writing. This script is for a database that already has people on it. It upserts
// tracks, phases, lessons, questions and sources, removes only content rows that no longer
// exist in content/*.json, and never writes to User, Session, Enrollment, PhaseProgress,
// TopicTick or QuizAttempt.
//
//   npx tsx scripts/sync-content.ts
//   npx tsx scripts/sync-content.ts --remap web 2 0,1,2,3,4,5,6,7,8,9,13,15,14,10,11,12,16,17,18,21,19,20,22,23,24,25,26,27,28,29,30,31,32,33
//
// The --remap argument carries the same permutation `scripts/reorder-items.mjs` applied to the
// curriculum: it rewrites the positional "groupIdx:itemIdx" keys that TopicTick and
// PhaseProgress.topicsDone store, so a learner's ticks keep pointing at the topic they ticked.
import 'dotenv/config'
import fs from 'node:fs'
import { createPrisma } from '../lib/prisma'
import { SLUGS } from '../lib/slugs'

const db = createPrisma()
const read = (f: string) => JSON.parse(fs.readFileSync(`content/${f}`, 'utf8'))

const args = process.argv.slice(2)
let remap: { track: string; phase: number; newIndexAt: Record<number, number> } | null = null
if (args[0] === '--remap') {
  const order = args[3].split(',').map(Number)
  const newIndexAt: Record<number, number> = {}
  order.forEach((old, pos) => { newIndexAt[old] = pos })
  remap = { track: args[1], phase: Number(args[2]), newIndexAt }
}

async function main() {
  const fields = read('fields.json'), backend = read('backend.json'), videos = read('videos.json')
  const lessons = read('lessons.json'), questions = read('questions.json'), sources = read('sources.json')

  for (const s of sources) {
    const data = {
      humanUrl: s.humanUrl ?? '', name: s.name, url: s.url, version: s.version ?? '',
      kind: s.kind, pageTitle: s.pageTitle ?? '', httpStatus: s.httpStatus ?? 200, checkedAt: new Date(s.checkedAt),
    }
    await db.source.upsert({ where: { slug: s.slug }, create: { slug: s.slug, ...data }, update: data })
  }
  for (const l of lessons) {
    const data = {
      trackSlug: l.trackSlug, phaseOrder: l.phaseOrder, topic: l.topic, sourceSlug: l.sourceSlug ?? '',
      lang: l.lang ?? 'php', explanation: l.explanation ?? '', code: l.code ?? '', expected: l.expected ?? '',
      sections: JSON.stringify(l.sections ?? []), exercise: l.exercise, passCheck: JSON.stringify(l.passCheck),
      estMinutes: l.estMinutes, status: l.status ?? 'published', checkedAt: new Date(l.checkedAt),
    }
    await db.lesson.upsert({ where: { key: l.key }, create: { key: l.key, ...data }, update: data })
  }
  for (const q of questions) {
    const data = {
      lessonKey: q.lessonKey, phaseKey: q.phaseKey, kind: q.kind ?? 'concept', prompt: q.prompt,
      options: JSON.stringify(q.options), correctIndex: q.correctIndex, why: q.why,
    }
    await db.question.upsert({ where: { id: q.id }, create: { id: q.id, ...data }, update: data })
  }

  // Tracks and phases carry the curriculum itself: phase `topics` is what renders the topic
  // order, so a reorder only reaches the site when these rows are written too.
  const backendTrack = {
    slug: 'backend', title: 'Backend Engineering', order: 0,
    goal: 'تتحول من مطور بيستخدم Laravel و Node.js لـ Backend Engineer بيصمم ويبني ويؤمّن ويختبر وينشر أنظمة حقيقية.',
    duration: '12–14 شهر',
    mastery: 'تبني Backend كامل لنظام حقيقي (مشروع التخرج) وتشرح كل قرار تقني.',
    tools: JSON.stringify(['PHP', 'Laravel', 'MySQL', 'Node.js', 'Docker', 'Redis']),
    projects: JSON.stringify(['Task Management API', 'E-commerce Backend', 'Restaurant Ordering System', 'Multi-Tenant SaaS']),
  }
  await db.track.upsert({ where: { slug: 'backend' }, create: backendTrack, update: backendTrack })
  const backendRow = await db.track.findUnique({ where: { slug: 'backend' } })
  for (const p of backend) {
    const data = {
      title: p.title, month: p.month ?? '', intro: (p.intro ?? []).join('\n'),
      topics: JSON.stringify(p.topics ?? []), project: p.project ?? '', criteria: p.criteria ?? '', detailed: true,
    }
    await db.phase.upsert({
      where: { trackId_order: { trackId: backendRow!.id, order: p.order } },
      create: { trackId: backendRow!.id, order: p.order, ...data }, update: data,
    })
  }
  let order = 1
  for (const f of fields) {
    const track = {
      slug: SLUGS[f.title], title: f.title, order: order++, goal: f.goal, duration: f.duration,
      mastery: f.mastery, tools: JSON.stringify(f.tools.length ? f.tools : f.notes),
      projects: JSON.stringify(f.projects),
    }
    await db.track.upsert({ where: { slug: track.slug }, create: track, update: track })
    const row = await db.track.findUnique({ where: { slug: track.slug } })
    const pt: { order: number; topics: unknown }[] = f.phaseTopics ?? []
    for (const [o, t] of f.phases as [number, string][]) {
      const data = { title: t, topics: JSON.stringify(pt.find((x) => x.order === o)?.topics ?? []) }
      await db.phase.upsert({
        where: { trackId_order: { trackId: row!.id, order: o } },
        create: { trackId: row!.id, order: o, ...data }, update: data,
      })
    }
  }

  // Content that no longer exists in content/*.json goes away. Nothing references these rows by
  // foreign key: progress is stored per phase, not per lesson.
  const keepLessons = new Set(lessons.map((l: any) => l.key))
  const keepQuestions = new Set(questions.map((q: any) => q.id))
  const keepSources = new Set(sources.map((s: any) => s.slug))
  const staleLessons = (await db.lesson.findMany({ select: { key: true } })).filter((r) => !keepLessons.has(r.key))
  const staleQuestions = (await db.question.findMany({ select: { id: true } })).filter((r) => !keepQuestions.has(r.id))
  const staleSources = (await db.source.findMany({ select: { slug: true } })).filter((r) => !keepSources.has(r.slug))
  if (staleLessons.length) await db.lesson.deleteMany({ where: { key: { in: staleLessons.map((r) => r.key) } } })
  if (staleQuestions.length) await db.question.deleteMany({ where: { id: { in: staleQuestions.map((r) => r.id) } } })
  if (staleSources.length) await db.source.deleteMany({ where: { slug: { in: staleSources.map((r) => r.slug) } } })

  if (remap) {
    const { track, phase, newIndexAt } = remap
    const tr = await db.track.findUnique({ where: { slug: track } })
    const ph = tr && (await db.phase.findUnique({ where: { trackId_order: { trackId: tr.id, order: phase } } }))
    if (!ph) throw new Error(`no phase ${track}/${phase} in this database`)
    const mapKey = (k: string) => {
      const [g, i] = k.split(':')
      const old = Number(i)
      return old in newIndexAt ? `${g}:${newIndexAt[old]}` : k
    }
    let ticks = 0
    for (const t of await db.topicTick.findMany({ where: { phaseId: ph.id } })) {
      const nk = mapKey(t.key)
      if (nk === t.key) continue
      await db.topicTick.delete({ where: { id: t.id } })
      await db.topicTick.upsert({
        where: { userId_phaseId_key: { userId: t.userId, phaseId: t.phaseId, key: nk } },
        create: { userId: t.userId, phaseId: t.phaseId, key: nk },
        update: {},
      })
      ticks++
    }
    let rows = 0
    for (const p of await db.phaseProgress.findMany({ where: { phaseId: ph.id } })) {
      let list: string[] = []
      try { list = JSON.parse(p.topicsDone) } catch { list = [] }
      const next = Array.from(new Set(list.map(mapKey)))
      if (JSON.stringify(next) !== JSON.stringify(list)) {
        await db.phaseProgress.update({ where: { id: p.id }, data: { topicsDone: JSON.stringify(next) } })
        rows++
      }
    }
    console.log(`remapped ${track}/${phase}: ${ticks} ticks, ${rows} progress rows`)
  }

  const counts = {
    sources: await db.source.count(), lessons: await db.lesson.count(), questions: await db.question.count(),
    tracks: await db.track.count(), phases: await db.phase.count(),
    users: await db.user.count(), attempts: await db.quizAttempt.count(), ticks: await db.topicTick.count(),
  }
  console.log('content synced', JSON.stringify(counts))
  if (staleLessons.length || staleQuestions.length || staleSources.length) {
    console.log(`removed stale: ${staleLessons.length} lessons, ${staleQuestions.length} questions, ${staleSources.length} sources`)
  }
  void videos
}
main().finally(() => db.$disconnect())
