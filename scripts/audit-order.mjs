// Ordering audit: every track is flattened in curriculum order, then each item is checked
// against a prerequisite table. A concept that appears before anything that teaches its
// prerequisite is reported as a violation. The table is deliberately conservative: it only
// names prerequisites that a beginner cannot pick up from the item's own text.
import fs from 'node:fs'

const fields = JSON.parse(fs.readFileSync('content/fields.json', 'utf8'))
const backend = JSON.parse(fs.readFileSync('content/backend.json', 'utf8'))
const SLUG = {
  'DevOps Engineering': 'devops', 'Penetration Testing & Cybersecurity': 'pentesting',
  'Mobile Application Development': 'mobile', 'Data Engineering': 'data-engineering',
  'QA Automation Engineering': 'qa-automation', 'Desktop Application Development': 'desktop',
  'Game Development Engineering': 'game-dev', 'Odoo ERP Development & Business Systems': 'odoo',
  'Web Frontend Engineering': 'web', 'UI Design': 'ui-design',
}

// concept -> what must be taught before it. Regexes run on the item name.
const RULES = [
  { name: 'class/object model', re: /\bclasses?\b|\bobjects?\b|constructor|inheritance|interface|abstract|polymorph|overload|encapsulation/i, needs: [/variables?|value types|data types/i, /methods?|functions?/i] },
  { name: 'runtime type inspection', re: /\bgettype\b|\btypeof\b|reflection|runtime type/i, needs: [/variables?|value types|data types/i, /classes?|objects?/i] },
  { name: 'generics', re: /\bgenerics?\b/i, needs: [/classes?|objects?|functions?|methods?/i] },
  { name: 'collections', re: /collections?|\blists?\b|dictionary|\barrays?\b/i, needs: [/variables?|data types|value types/i, /loops?|iteration/i] },
  { name: 'LINQ', re: /\blinq\b/i, needs: [/collections?|\barrays?\b|\blists?\b/i] },
  { name: 'delegates & events', re: /\bdelegates?\b|\bevents?\b|callbacks?/i, needs: [/functions?|methods?/i] },
  { name: 'async / promises', re: /\basync\b|\bawait\b|promises?|\bthreads?\b|concurren|race condition|mutex|lock/i, needs: [/functions?|methods?/i] },
  { name: 'HTTP / API', re: /\bhttp\b|\brest\b|\bapi\b|endpoint|request/i, needs: [/variables?|data types/i] },
  { name: 'database tables', re: /\bsql\b|\btables?\b|schema|migration|\borm\b|query/i, needs: [/data types|variables?|relational|normaliz/i] },
  { name: 'SQL joins', re: /\bjoins?\b|group by|aggregate/i, needs: [/tables?|\bselect\b|relational/i] },
  { name: 'containers', re: /docker|container|image build|kubernetes/i, needs: [/process(es)?|linux|filesystem|command/i] },
  { name: 'CI pipelines', re: /\bci\b|\bcd\b|pipeline|github actions|jenkins/i, needs: [/git|build|test/i] },
  { name: 'testing', re: /\btests?\b|assert|unit test|e2e/i, needs: [/functions?|methods?|code/i] },
  { name: 'React state', re: /\bstate\b|\bhooks?\b|\bprops\b|component lifecycle/i, needs: [/javascript|functions?|\bjsx\b|typescript/i] },
  { name: 'TypeScript types', re: /typescript|type hints|type system|everyday types|narrowing/i, needs: [/variables?|javascript|types?\b/i] },
  { name: 'data structures', re: /hash map|hash table|linked list|tree|heap|graph/i, needs: [/arrays?|variables?|loops?/i] },
  { name: 'algorithms', re: /sorting|search algorithm|big o|complexity|recursion/i, needs: [/functions?|loops?|arrays?/i] },
]

const tracks = new Map()
const push = (track, phase, topic, items) => {
  if (!tracks.has(track)) tracks.set(track, [])
  items.forEach((it, ii) => tracks.get(track).push({ key: `${track}/${phase}/0/${ii}`, name: it.name, phase, ii }))
}
for (const f of fields) {
  const t = SLUG[f.title] || f.title
  for (const p of f.phaseTopics || []) for (const tp of p.topics || []) push(t, p.order, tp.title, tp.items)
}
for (const b of backend) for (const tp of b.topics || []) push('backend', b.order, tp.title, tp.items)

const out = { tracks: {}, violations: [] }
for (const [track, items] of tracks) {
  const firstHit = (re, before) => items.findIndex((x, i) => i < before && re.test(x.name))
  for (let i = 0; i < items.length; i++) {
    const it = items[i]
    for (const r of RULES) {
      if (!r.re.test(it.name)) continue
      // a rule never requires itself: a later item of the same concept is not a prerequisite
      const missing = r.needs.filter((need) => {
        const j = items.findIndex((x, k) => k < i && need.test(x.name) && !r.re.test(x.name))
        return j < 0
      })
      if (missing.length) out.violations.push({ track, key: it.key, name: it.name, concept: r.name, missing: missing.map(String), at: i })
    }
  }
  out.tracks[track] = { items: items.length, violations: out.violations.filter((v) => v.track === track).length }
}
fs.writeFileSync('content-src/order-audit.json', JSON.stringify(out, null, 1))
const byTrack = Object.entries(out.tracks)
console.log('tracks:', byTrack.length, 'items:', byTrack.reduce((a, [, v]) => a + v.items, 0), 'violations:', out.violations.length)
for (const [t, v] of byTrack.sort((a, b) => b[1].violations - a[1].violations)) console.log(String(v.violations).padStart(4), '/', String(v.items).padStart(4), t)
