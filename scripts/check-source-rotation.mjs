// Detects a station whose lessons and sources fell one slot out of step: a run of at least three
// consecutive lessons where each lesson's source title matches the NEXT lesson's topic and not its
// own. A single lesson can legitimately cite a page titled differently from our lesson name, so the
// signal is the run, not the individual lesson.
import fs from 'node:fs'
const L = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const S = JSON.parse(fs.readFileSync('content/sources.json', 'utf8'))
const by = new Map(S.map((s) => [s.slug, s]))
const STOP = new Set(['the','and','with','for','from','into','your','you','how','what','when','why','a','an','of','in','on','to','vs','using','use','first','new','overview','basics','intro','introduction','guide','docs','documentation','manual','php','node','js','nodejs','api','apis'])
const words = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter((w) => w.length > 2 && !STOP.has(w))
const score = (topic, s) => {
  if (!s) return 0
  const hay = new Set(words(`${s.pageTitle || ''} ${s.name || ''} ${s.slug || ''}`))
  return words(topic).filter((w) => hay.has(w)).length
}
const stations = new Map()
for (const l of L) {
  const k = l.trackSlug + '/' + l.phaseOrder
  if (!stations.has(k)) stations.set(k, [])
  stations.get(k).push(l)
}
const runs = []
for (const [station, ls] of stations) {
  ls.sort((a, b) => (+a.key.split('/')[2] - +b.key.split('/')[2]) || (+a.key.split('/')[3] - +b.key.split('/')[3]))
  let run = []
  const flush = () => { if (run.length >= 3) runs.push({ station, from: run[0].key, to: run[run.length - 1].key, length: run.length }); run = [] }
  ls.forEach((l, i) => {
    const own = score(l.topic, by.get(l.sourceSlug))
    const nextTopic = i < ls.length - 1 ? ls[i + 1].topic : null
    const next = nextTopic ? score(nextTopic, by.get(l.sourceSlug)) : 0
    if (own === 0 && next > 0) run.push(l)
    else flush()
  })
  flush()
}
console.log(JSON.stringify({ runs: runs.length, runsDetail: runs }, null, 1))
