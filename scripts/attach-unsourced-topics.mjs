// Content that arrives for a topic that had no source carries its own fetched sources. Two things
// must line up afterwards, and this script does both after every merge:
//   1. the curriculum topic points at the source the lesson cites (the integrity test requires
//      item.source === lesson.sourceSlug)
//   2. that source stays in the registry even though no part's phase block references it
import fs from 'node:fs'
const parts = fs.readdirSync('content-src/parts').filter(f => f.endsWith('.json'))
const partSources = []
const lessons = []
for (const f of parts) {
  const p = JSON.parse(fs.readFileSync('content-src/parts/' + f, 'utf8'))
  partSources.push(...(p.sources || []))
  lessons.push(...(p.lessons || []))
}
const backend = JSON.parse(fs.readFileSync('content/backend.json', 'utf8'))
let set = 0
for (const l of lessons) {
  const [slug, order, gi, ii] = l.key.split('/')
  if (slug !== 'backend') continue
  const ph = backend.find(x => String(x.order) === order)
  if (!ph) continue
  const it = ph.topics[Number(gi)] && ph.topics[Number(gi)].items[Number(ii)]
  if (!it) continue
  if (it.source !== l.sourceSlug) { it.source = l.sourceSlug; set++ }
}
fs.writeFileSync('content/backend.json', JSON.stringify(backend, null, 1) + '\n')
const sources = JSON.parse(fs.readFileSync('content/sources.json', 'utf8'))
const bySlug = new Map(sources.map(s => [s.slug, s]))
let added = 0
for (const s of partSources) if (!bySlug.has(s.slug)) { bySlug.set(s.slug, s); added++ }
fs.writeFileSync('content/sources.json', JSON.stringify([...bySlug.values()], null, 1) + '\n')
console.log(`curriculum topics pointed at their lesson's source: ${set} | sources restored to the registry: ${added}`)
