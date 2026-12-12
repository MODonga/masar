// A lesson's source must be a page about the lesson's topic. This compares the words in the lesson
// topic with the words in the source's page title (and its slug), and reports lessons where none of
// the topic's meaningful words appear in either. It is a screening check: a hit means "look here",
// not "wrong", because a legitimate page may title itself differently from our lesson.
import fs from 'node:fs'
const L = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const S = JSON.parse(fs.readFileSync('content/sources.json', 'utf8'))
const by = new Map(S.map((s) => [s.slug, s]))
const STOP = new Set(['the','and','with','for','from','into','your','you','how','what','when','why','a','an','of','in','on','to','vs','using','use','first','new','overview','basics','intro','introduction','guide','docs','documentation','api','apis','module','modules','class','classes','function','functions','type','types'])
const words = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter((w) => w.length > 2 && !STOP.has(w))
const hits = []
let checked = 0
for (const l of L) {
  const topic = String(l.topic || '')
  const tw = words(topic)
  if (!tw.length) continue // Arabic or numeric title: nothing to compare
  const s = by.get(l.sourceSlug)
  if (!s) { hits.push({ key: l.key, topic, source: l.sourceSlug, why: 'no source record' }); continue }
  checked++
  const hay = new Set(words(`${s.pageTitle || ''} ${s.name || ''} ${s.slug || ''} ${s.url || ''}`))
  const shared = tw.filter((w) => hay.has(w))
  if (!shared.length) hits.push({ key: l.key, topic, source: l.sourceSlug, title: s.pageTitle || s.name })
}
console.log(JSON.stringify({ checked, flagged: hits.length, hits: hits.slice(0, 40) }, null, 1))
