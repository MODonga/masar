import { db } from '../lib/db.ts'
async function main() {
  const tracks = await db.track.findMany()
  const out: any[] = []
  let totalItems = 0
  for (const tr of tracks) {
    const phases = await db.phase.findMany({ where: { trackId: tr.id } })
    const lessons = await db.lesson.findMany({ where: { trackSlug: tr.slug } })
    for (const ph of phases) {
      const topics = JSON.parse(ph.topics || '[]')
      const items: string[] = []
      topics.forEach((t: any, ti: number) => (t.items || []).forEach((it: any, ii: number) => items.push(`${ti}:${ii}`)))
      totalItems += items.length
      const lk = new Set(lessons.filter((l) => l.phaseOrder === ph.order).map((l) => l.key.split('/').slice(2).join(':')))
      const missing = items.filter((k) => !lk.has(k))
      if (missing.length) out.push({ station: `${tr.slug}/${ph.order}`, items: items.length, lessons: lk.size, missing: missing.length })
    }
  }
  console.log(JSON.stringify({ totalItems, openTotal: out.reduce((s, r) => s + r.missing, 0), out }, null, 1))
}
main()
