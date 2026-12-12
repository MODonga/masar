// Lesson title against source page title, in batches. Prints only the pairs where the two share no
// meaningful word, so a person can read the pair and decide: wrong page, or a page that legitimately
// covers a wider topic than the lesson. Not a verdict by itself.
import fs from 'node:fs'
const track = process.argv[2] || 'backend'
const batch = Number(process.argv[3] || 50)
const L = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8')).filter((l) => l.trackSlug === track)
const S = new Map(JSON.parse(fs.readFileSync('content/sources.json', 'utf8')).map((s) => [s.slug, s]))
const STOP = new Set(['the','and','with','for','from','into','your','you','how','what','when','why','a','an','of','in','on','to','vs','using','use','first','new','overview','basics','intro','introduction','guide','docs','documentation','manual','php','node','js','nodejs','api','apis','part','chapter'])
const words = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter((w) => w.length > 2 && !STOP.has(w))
let checked = 0, flagged = 0
const rows = []
for (const l of L) {
  const tw = words(l.topic)
  if (!tw.length) { checked++; continue } // Arabic title: nothing to compare mechanically
  const s = S.get(l.sourceSlug)
  if (!s) { rows.push({ key: l.key, topic: l.topic, source: l.sourceSlug, title: 'NO SOURCE RECORD' }); flagged++; checked++; continue }
  const hay = new Set(words(`${s.pageTitle || ''} ${s.name || ''} ${s.slug}`))
  const shared = tw.filter((w) => hay.has(w))
  checked++
  if (!shared.length) { rows.push({ key: l.key, topic: l.topic, source: l.sourceSlug, title: s.pageTitle || s.name }); flagged++ }
}
const batches = []
for (let i = 0; i < rows.length; i += batch) batches.push({ batch: batches.length + 1, from: i + 1, to: Math.min(i + batch, rows.length), rows: rows.slice(i, i + batch) })
console.log(JSON.stringify({ track, lessons: L.length, checked, flagged, note: 'checked includes Arabic-titled lessons with nothing to compare mechanically', batches }, null, 1))
