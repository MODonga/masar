// Topics that had no source get one from content-src/topic-sources.json. The mapping lives in its own
// file so it survives every merge: backend phases are edited in content/backend.json, field topics in
// content/fields.json, and both are rewritten whenever a part lands.
import fs from 'node:fs'
const map = JSON.parse(fs.readFileSync('content-src/topic-sources.json', 'utf8'))
const SLUG = {
  'DevOps Engineering': 'devops', 'Penetration Testing & Cybersecurity': 'pentesting',
  'Mobile Application Development': 'mobile', 'Data Engineering': 'data-engineering',
  'QA Automation Engineering': 'qa-automation', 'Desktop Application Development': 'desktop',
  'Game Development Engineering': 'game-dev', 'Odoo ERP Development & Business Systems': 'odoo',
  'Web Frontend Engineering': 'web', 'UI Design': 'ui-design',
}
const backend = JSON.parse(fs.readFileSync('content/backend.json', 'utf8'))
const fields = JSON.parse(fs.readFileSync('content/fields.json', 'utf8'))
let set = 0, missing = []
for (const [key, slug] of Object.entries(map)) {
  const [track, order, gi, ii] = key.split('/')
  let item = null
  if (track === 'backend') {
    const ph = backend.find(p => String(p.order) === order)
    item = ph?.topics?.[+gi]?.items?.[+ii] ?? null
  } else {
    for (const f of fields) {
      if (SLUG[f.title] !== track) continue
      const e = (f.phaseTopics ?? []).find(x => String(x.order) === order)
      const cand = e?.topics?.[+gi]?.items?.[+ii]
      if (cand) { item = cand; break }
    }
  }
  if (!item) { missing.push(key); continue }
  if (item.source !== slug) { item.source = slug; set++ }
}
fs.writeFileSync('content/backend.json', JSON.stringify(backend, null, 1) + '\n')
fs.writeFileSync('content/fields.json', JSON.stringify(fields, null, 1) + '\n')
console.log(`topic sources applied: ${set}${missing.length ? ' | topics not found: ' + missing.join(', ') : ''}`)
