// Verifies every multiple-choice question: structure, uniqueness, and that output questions
// match the lesson's really-executed output. Fails loudly; nothing ships unverified.
import fs from 'node:fs'
const qs = JSON.parse(fs.readFileSync('content/questions.json', 'utf8'))
const lessons = new Map(JSON.parse(fs.readFileSync('content/lessons.json', 'utf8')).map(l => [l.key, l]))
let bad = 0
const ids = new Set()
for (const q of qs) {
  const fail = m => { bad++; console.log('FAIL', q.id, m) }
  if (ids.has(q.id)) fail('duplicate id'); ids.add(q.id)
  const l = lessons.get(q.lessonKey)
  if (!l) { fail('lesson missing'); continue }
  if (q.phaseKey !== q.lessonKey.split('/').slice(0, 2).join('/')) fail('phaseKey mismatch')
  if (!q.prompt || q.prompt.length < 8) fail('prompt too short')
  if (!q.why || q.why.length < 8) fail('why too short')
  if (!Array.isArray(q.options) || q.options.length !== 4) fail('needs exactly 4 options')
  if (new Set(q.options).size !== q.options.length) fail('duplicate options')
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) fail('bad correctIndex')
  if (q.options.some(o => typeof o !== 'string' || !o.trim())) fail('empty option')
  if (q.kind === 'output') {
    const expected = l.expected.replace(/\n+$/, '')
    if (q.options[q.correctIndex] !== expected) fail('output question answer != recorded lesson output')
  }
}
// every lesson in phase 1 must have 3 questions
const phase1 = [...lessons.values()].filter(l => l.phaseOrder === 1)
for (const l of phase1) {
  const n = qs.filter(q => q.lessonKey === l.key).length
  if (n !== 3) { bad++; console.log('FAIL', l.key, 'has', n, 'questions (expected 3)') }
}
console.log(`\n${qs.length} questions, ${phase1.length} phase-1 lessons, ${bad} problems`)
process.exit(bad ? 1 : 0)
