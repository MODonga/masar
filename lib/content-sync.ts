// One implementation of "write content/*.json into the database", used by both entry points.
//
// The rule this file exists for: content updates must never take a learner's work with them.
// It only writes content tables (Track, Phase, Lesson, Question, Source, Resource) and never
// touches User, Session, Enrollment, PhaseProgress, TopicTick or QuizAttempt.
//
//   npx tsx scripts/seed.ts              # first install, or after a content change
//   npx tsx scripts/sync-content.ts      # same, on a database that already has learners
import fs from 'node:fs'
import path from 'node:path'
import type { createPrisma } from './prisma'
import { SLUGS } from './slugs'

type Db = ReturnType<typeof createPrisma>

const read = (root: string, f: string) => JSON.parse(fs.readFileSync(path.join(root, 'content', f), 'utf8'))

export type Remap = { track: string; phase: number; newIndexAt: Record<number, number> }

export async function syncContent(
  db: Db,
  opts: { root?: string; remap?: Remap | null } = {},
) {
  const root = opts.root ?? process.cwd()
  const fields = read(root, 'fields.json')
  const backend = read(root, 'backend.json')
  const videos = read(root, 'videos.json')
  const lessons = read(root, 'lessons.json')
  const questions = read(root, 'questions.json')
  const sources = read(root, 'sources.json')

  for (const s of sources) {
    const data = {
      humanUrl: s.humanUrl ?? '', name: s.name, url: s.url, version: s.version ?? '',
      kind: s.kind, pageTitle: s.pageTitle ?? '', httpStatus: s.httpStatus ?? 200,
      checkedAt: new Date(s.checkedAt),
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

  // Tracks and phases carry the curriculum itself: a phase's `topics` is what renders the topic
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

  // Content rows that no longer exist in content/*.json go away. Nothing references them by
  // foreign key: progress is stored per phase, not per lesson.
  const keepLessons = new Set(lessons.map((l: { key: string }) => l.key))
  const keepQuestions = new Set(questions.map((q: { id: string }) => q.id))
  const keepSources = new Set(sources.map((s: { slug: string }) => s.slug))
  const allLessons: { key: string }[] = await db.lesson.findMany({ select: { key: true } })
  const allQuestions: { id: string }[] = await db.question.findMany({ select: { id: true } })
  const allSources: { slug: string }[] = await db.source.findMany({ select: { slug: true } })
  const staleLessons = allLessons.map((r) => r.key).filter((k) => !keepLessons.has(k))
  const staleQuestions = allQuestions.map((r) => r.id).filter((k) => !keepQuestions.has(k))
  const staleSources = allSources.map((r) => r.slug).filter((k) => !keepSources.has(k))
  if (staleLessons.length) await db.lesson.deleteMany({ where: { key: { in: staleLessons } } })
  if (staleQuestions.length) await db.question.deleteMany({ where: { id: { in: staleQuestions } } })
  if (staleSources.length) await db.source.deleteMany({ where: { slug: { in: staleSources } } })

  // Resources are platform content, not learner data: rebuilding them is safe.
  await db.resource.deleteMany()
  for (const v of videos) await db.resource.create({ data: { ...v, body: JSON.stringify(v.body) } })

  if (opts.remap) {
    const { track, phase, newIndexAt } = opts.remap
    const tr = await db.track.findUnique({ where: { slug: track } })
    const ph = tr && (await db.phase.findUnique({ where: { trackId_order: { trackId: tr.id, order: phase } } }))
    if (!ph) throw new Error(`no phase ${track}/${phase} in this database`)
    const mapKey = (k: string) => {
      const [g, i] = k.split(':')
      const old = Number(i)
      return old in newIndexAt ? `${g}:${newIndexAt[old]}` : k
    }
    for (const t of await db.topicTick.findMany({ where: { phaseId: ph.id } })) {
      const nk = mapKey(t.key)
      if (nk === t.key) continue
      await db.topicTick.delete({ where: { id: t.id } })
      await db.topicTick.upsert({
        where: { userId_phaseId_key: { userId: t.userId, phaseId: t.phaseId, key: nk } },
        create: { userId: t.userId, phaseId: t.phaseId, key: nk }, update: {},
      })
    }
    for (const p of await db.phaseProgress.findMany({ where: { phaseId: ph.id } })) {
      let list: string[] = []
      try { list = JSON.parse(p.topicsDone) } catch { list = [] }
      const next = Array.from(new Set(list.map(mapKey)))
      if (JSON.stringify(next) !== JSON.stringify(list)) {
        await db.phaseProgress.update({ where: { id: p.id }, data: { topicsDone: JSON.stringify(next) } })
      }
    }
  }

  return {
    sources: await db.source.count(), lessons: await db.lesson.count(), questions: await db.question.count(),
    tracks: await db.track.count(), phases: await db.phase.count(), resources: await db.resource.count(),
    users: await db.user.count(), attempts: await db.quizAttempt.count(), ticks: await db.topicTick.count(),
    removed: { lessons: staleLessons.length, questions: staleQuestions.length, sources: staleSources.length },
  }
}
