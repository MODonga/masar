import 'dotenv/config'
import { createPrisma } from '../lib/prisma'
import fs from 'node:fs'
import { SLUGS } from '../lib/slugs'
const db = createPrisma()
const read = (f: string) => JSON.parse(fs.readFileSync(`content/${f}`, 'utf8'))
async function main() {
  const fields = read('fields.json'), backend = read('backend.json'), videos = read('videos.json')
  await db.quizAttempt.deleteMany(); await db.question.deleteMany(); await db.resource.deleteMany(); await db.lesson.deleteMany(); await db.phase.deleteMany(); await db.track.deleteMany(); await db.source.deleteMany()
  const lessons = read('lessons.json')
  // map explicitly: part files may carry runner evidence (executedWith/executedAt) the DB does not store
  await db.lesson.createMany({ data: lessons.map((l: any) => ({
    key: l.key, trackSlug: l.trackSlug, phaseOrder: l.phaseOrder, topic: l.topic, sourceSlug: l.sourceSlug ?? '',
    lang: l.lang ?? 'php', explanation: l.explanation ?? '', code: l.code ?? '', expected: l.expected ?? '',
    sections: JSON.stringify(l.sections ?? []), exercise: l.exercise,
    passCheck: JSON.stringify(l.passCheck), estMinutes: l.estMinutes, status: l.status ?? 'published',
    checkedAt: new Date(l.checkedAt) })) })
  const questions = read('questions.json')
  await db.question.createMany({ data: questions.map((q: any) => ({
    id: q.id, lessonKey: q.lessonKey, phaseKey: q.phaseKey, kind: q.kind ?? 'concept', prompt: q.prompt,
    options: JSON.stringify(q.options), correctIndex: q.correctIndex, why: q.why })) })
  const sources = read('sources.json')
  await db.source.createMany({ data: sources.map((s: any) => ({ humanUrl: s.humanUrl ?? '',
    slug: s.slug, name: s.name, url: s.url, version: s.version ?? '', kind: s.kind,
    pageTitle: s.pageTitle ?? '', httpStatus: s.httpStatus ?? 200, checkedAt: new Date(s.checkedAt) })) })
  await db.track.create({ data: {
    slug: 'backend', title: 'Backend Engineering', order: 0,
    goal: 'تتحول من مطور بيستخدم Laravel و Node.js لـ Backend Engineer بيصمم ويبني ويؤمّن ويختبر وينشر أنظمة حقيقية.',
    // Backend's own phase list runs الشهر 1..14, so its duration is that structure, not a guess.
    duration: '12–14 شهر',
    mastery: 'تبني Backend كامل لنظام حقيقي (مشروع التخرج) وتشرح كل قرار تقني.',
    tools: JSON.stringify(['PHP', 'Laravel', 'MySQL', 'Node.js', 'Docker', 'Redis']),
    projects: JSON.stringify(['Task Management API', 'E-commerce Backend', 'Restaurant Ordering System', 'Multi-Tenant SaaS']),
    phases: { create: backend.map((p: any) => ({ order: p.order, title: p.title, month: p.month, intro: p.intro.join('\n'),
      topics: JSON.stringify(p.topics), project: p.project, criteria: p.criteria, detailed: true })) } } })
  let i = 1
  for (const f of fields) {
    const pt: { order: number; topics: unknown }[] = f.phaseTopics ?? []
    await db.track.create({ data: {
      slug: SLUGS[f.title], title: f.title, order: i++, goal: f.goal, duration: f.duration, mastery: f.mastery,
      tools: JSON.stringify(f.tools.length ? f.tools : f.notes), projects: JSON.stringify(f.projects),
      phases: { create: f.phases.map(([o, t]: [number, string]) => ({ order: o, title: t,
        topics: JSON.stringify(pt.find(x => x.order === o)?.topics ?? []) })) } } })
  }
  for (const v of videos) await db.resource.create({ data: { ...v, body: JSON.stringify(v.body) } })
  console.log(await db.track.count(), 'tracks', await db.phase.count(), 'phases', await db.resource.count(), 'resources', await db.source.count(), 'sources', await db.lesson.count(), 'lessons', await db.question.count(), 'questions')
}
main().finally(() => db.$disconnect())
