// Mechanical source check: for every lesson in a track, open its source URL and record the status.
// This answers one question only — does the link still work — and deliberately does not try to judge
// whether the page still explains the lesson's topic; that comparison is a separate, human step.
import fs from 'node:fs'
const track = process.argv[2] || 'backend'
const L = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const S = JSON.parse(fs.readFileSync('content/sources.json', 'utf8'))
const by = new Map(S.map((s) => [s.slug, s]))
const slugs = [...new Set(L.filter((l) => l.trackSlug === track).map((l) => l.sourceSlug))]
const targets = slugs.map((s) => by.get(s)).filter(Boolean)
const out = []
let i = 0
const CONC = 12
async function one(s) {
  const rec = { slug: s.slug, url: s.url, status: null, error: null, finalUrl: null }
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 12000)
    const r = await fetch(s.url, { redirect: 'follow', signal: ctrl.signal, headers: { 'user-agent': 'Mozilla/5.0 (masar-source-check)' } })
    clearTimeout(t)
    rec.status = r.status
    rec.finalUrl = r.url
    if (r.status >= 400) rec.error = 'http ' + r.status
  } catch (e) {
    rec.error = String(e.message || e)
  }
  return rec
}
async function worker() { while (i < targets.length) { const s = targets[i++]; out.push(await one(s)) } }
await Promise.all(Array.from({ length: CONC }, worker))
const broken = out.filter((r) => r.error)
const moved = out.filter((r) => r.finalUrl && r.finalUrl.replace(/\/$/, '') !== r.url.replace(/\/$/, ''))
console.log(JSON.stringify({ track, lessons: L.filter((l) => l.trackSlug === track).length, uniqueSources: targets.length, ok: out.length - broken.length, broken: broken.length, moved: moved.length, brokenList: broken.slice(0, 30), movedList: moved.slice(0, 15) }, null, 1))
fs.writeFileSync('/tmp/source-check-' + track + '.json', JSON.stringify(out, null, 1))
