// Inventory for fields outside Backend: station counts, duplication by type, and source state.
// No verdicts and no scores: this is a register, so it only records what the tree shows.
import fs from 'node:fs'
const L = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const Q = JSON.parse(fs.readFileSync('content/questions.json', 'utf8'))
const S = JSON.parse(fs.readFileSync('content/sources.json', 'utf8'))
const bySlug = new Map(S.map((s) => [s.slug, s]))
const tracks = [...new Set(L.map((l) => l.trackSlug))].filter((t) => t !== 'backend')
const out = {}
for (const tr of tracks) {
  const ls = L.filter((l) => l.trackSlug === tr)
  const phases = [...new Set(ls.map((l) => l.phaseOrder))].sort((a, b) => a - b)
  const stations = phases.map((p) => {
    const row = ls.filter((l) => l.phaseOrder === p)
    return { n: p, lessons: row.length, questions: Q.filter((q) => q.phaseKey === `${tr}/${p}`).length, drafts: row.filter((l) => l.status !== 'published').length }
  })
  const srcCount = {}
  for (const l of ls) srcCount[l.sourceSlug] = (srcCount[l.sourceSlug] || 0) + 1
  const reused = Object.entries(srcCount).filter(([, n]) => n > 1).map(([slug, n]) => ({ slug, lessons: n, title: bySlug.get(slug)?.pageTitle || bySlug.get(slug)?.name || '' }))
  const noVersion = ls.filter((l) => { const s = bySlug.get(l.sourceSlug); return s && !s.version }).length
  // content duplication: same topic name inside the field
  const byTopic = {}
  for (const l of ls) (byTopic[l.topic] = byTopic[l.topic] || []).push(l.key)
  const contentDup = Object.entries(byTopic).filter(([, k]) => k.length > 1).map(([topic, keys]) => ({ topic, keys }))
  // example duplication: identical code block reused
  const byCode = {}
  for (const l of ls) if ((l.code || '').trim().length > 40) (byCode[l.code.trim()] = byCode[l.code.trim()] || []).push(l.key)
  const exampleDup = Object.entries(byCode).filter(([, k]) => k.length > 1).map(([, keys]) => ({ keys }))
  out[tr] = { lessons: ls.length, published: ls.filter((l) => l.status === 'published').length, drafts: ls.filter((l) => l.status !== 'published').length, questions: Q.filter((q) => q.phaseKey.startsWith(tr + '/')).length, sources: Object.keys(srcCount).length, stations, reused, noVersion, contentDup, exampleDup }
}
// cross-field: sources shared with backend or another field, and topics repeated across fields
const sharedSources = []
const slugFields = {}
for (const l of L) (slugFields[l.sourceSlug] = slugFields[l.sourceSlug] || new Set()).add(l.trackSlug)
for (const [slug, fields] of Object.entries(slugFields)) if (fields.size > 1) sharedSources.push({ slug, fields: [...fields] })
const topicFields = {}
for (const l of L) (topicFields[l.topic] = topicFields[l.topic] || new Set()).add(l.trackSlug)
const sharedTopics = Object.entries(topicFields).filter(([, f]) => f.size > 1).map(([topic, f]) => ({ topic, fields: [...f] }))
fs.writeFileSync('/tmp/inventory.json', JSON.stringify({ fields: out, sharedSources, sharedTopics }, null, 1))
console.log(JSON.stringify({ fields: Object.keys(out).length, sharedSources: sharedSources.length, sharedTopics: sharedTopics.length, perField: Object.fromEntries(Object.entries(out).map(([k, v]) => [k, `${v.lessons} lessons / ${v.stations.length} stations / ${v.sources} sources / ${v.reused.length} reused / ${v.noVersion} no version / ${v.contentDup.length} topic dup / ${v.exampleDup.length} example dup`])) }, null, 1))
