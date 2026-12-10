// Term-level ordering audit: a lesson must not use a concept before the track has taught it.
// Order inside a track is curriculum order (phase, then topic, then item). For each term used in
// a lesson's code or explanation, the audit looks for a lesson at or before it whose topic names
// the concept. No such lesson means the term is used before it is taught.
import fs from 'node:fs'

const L = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const terms = [
  { term: 'GetType/typeof', use: /\bGetType\s*\(|\btypeof\s*\(/, taught: /classes?|objects?|type system|value types|data types/i },
  { term: 'class/constructor', use: /\bnew\s+[A-Z]\w*\s*\(|\bclass\s+\w+|\bconstructor\b/, taught: /classes?|objects?|constructors?/i },
  { term: 'inheritance/interface', use: /\b:\s*[A-Z]\w*\b|\binterface\s+\w+|\boverride\b|\babstract\b/, taught: /inheritance|interfaces?|abstract/i },
  { term: 'delegate/event/lambda', use: /\bdelegate\b|\bevent\b|=>\s*\{|\bAction<|\bFunc</, taught: /delegates?|events?|lambdas?/i },
  { term: 'generics', use: /<\s*[A-Z]\w*\s*>|\bList<|\bDictionary<|\bTask</, taught: /generics?|collections?|lists?|tasks?/i },
  { term: 'LINQ', use: /\.Where\s*\(|\.Select\s*\(|\.FirstOrDefault\s*\(|from\s+\w+\s+in\s+/, taught: /linq/i },
  { term: 'async/await', use: /\basync\b|\bawait\b/, taught: /async|await|promises?/i },
  { term: 'try/catch', use: /\btry\s*\{|\bcatch\s*\(/, taught: /exceptions?|errors?|error handling/i },
  { term: 'struct/enum', use: /\bstruct\s+\w+|\benum\s+\w+/, taught: /structs?|enums?/i },
  { term: 'SQL', use: /\bSELECT\b|\bINSERT\s+INTO\b|\bJOIN\b/i, taught: /sql|tables?|queries|database/i },
  { term: 'HTTP call', use: /\bfetch\s*\(|axios\.|http\.(Get|Post)|HttpClient/, taught: /http|api|requests?/i },
  { term: 'React hooks', use: /\buseState\b|\buseEffect\b/, taught: /hooks?|state/i },
]
const byTrack = new Map()
for (const l of L) {
  if (!byTrack.has(l.trackSlug)) byTrack.set(l.trackSlug, [])
  byTrack.get(l.trackSlug).push(l)
}
const order = (l) => [l.phaseOrder, ...l.key.split('/').slice(2).map(Number)]
const cmp = (a, b) => { const x = order(a), y = order(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d } return 0 }
const out = []
for (const [track, list] of byTrack) {
  list.sort(cmp)
  for (let i = 0; i < list.length; i++) {
    const l = list[i]
    const text = [l.explanation || '', l.code || '', JSON.stringify(l.sections || '')].join('\n')
    for (const t of terms) {
      if (!t.use.test(text)) continue
      const taught = list.findIndex((x, k) => k <= i && (t.taught.test(x.topic) || t.taught.test(x.key)))
      if (taught < 0) out.push({ track, key: l.key, topic: l.topic, term: t.term, lang: l.lang })
    }
  }
}
fs.writeFileSync('content-src/term-audit.json', JSON.stringify(out, null, 1))
const perTrack = {}
for (const v of out) perTrack[v.track] = (perTrack[v.track] || 0) + 1
console.log('tracks:', byTrack.size, 'findings:', out.length)
console.log(Object.entries(perTrack).sort((a, b) => b[1] - a[1]).map(([t, n]) => n + ' ' + t).join(' | '))
const byTerm = {}
for (const v of out) byTerm[v.term] = (byTerm[v.term] || 0) + 1
console.log(Object.entries(byTerm).sort((a, b) => b[1] - a[1]).map(([t, n]) => n + ' ' + t).join(' | '))
