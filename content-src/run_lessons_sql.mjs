// Runs every SQL lesson against a real PostgreSQL 19 engine (PGlite, WASM) and checks expected output.
// Usage: node content-src/run_lessons_sql.mjs [--write]
import { PGlite } from '@electric-sql/pglite'
import fs from 'node:fs'
const file = 'content/lessons.json'
const lessons = JSON.parse(fs.readFileSync(file, 'utf8'))
const write = process.argv.includes('--write')

function splitStatements(sql) {
  const out = []; let cur = ''; let i = 0; let state = 'n'; let tag = ''
  while (i < sql.length) {
    const ch = sql[i], nx = sql[i + 1]
    if (state === 'n') {
      if (ch === "'") { state = 'sq'; cur += ch; i++; continue }
      if (ch === '-' && nx === '-') { state = 'lc'; cur += '--'; i += 2; continue }
      if (ch === '/' && nx === '*') { state = 'bc'; cur += '/*'; i += 2; continue }
      if (ch === '$') { const m = /^\$[A-Za-z_]*\$/.exec(sql.slice(i)); if (m) { tag = m[0]; state = 'dq'; cur += tag; i += tag.length; continue } }
      if (ch === ';') { out.push(cur); cur = ''; i++; continue }
      cur += ch; i++; continue
    }
    if (state === 'sq') { if (ch === "'") { if (nx === "'") { cur += "''"; i += 2; continue } state = 'n' } cur += ch; i++; continue }
    if (state === 'lc') { if (ch === '\n') state = 'n'; cur += ch; i++; continue }
    if (state === 'bc') { if (ch === '*' && nx === '/') { state = 'n'; cur += '*/'; i += 2; continue } cur += ch; i++; continue }
    if (state === 'dq') { if (sql.startsWith(tag, i)) { state = 'n'; cur += tag; i += tag.length; continue } cur += ch; i++; continue }
  }
  if (cur.trim()) out.push(cur)
  return out.filter(s => s.trim())
}
const cell = v => v === null || v === undefined ? 'NULL' : typeof v === 'boolean' ? (v ? 't' : 'f') : String(v)
function fmt(rows, fields) {
  const cols = fields.map(f => f.name)
  if (!rows.length) return '(0 rows)'
  const body = rows.map(r => cols.map(c => cell(r[c])))
  const w = cols.map((c, i) => Math.max(c.length, ...body.map(row => row[i].length)))
  const line = a => a.map((v, i) => v.padEnd(w[i])).join(' | ').replace(/\s+$/, '')
  const sep = w.map(x => '-'.repeat(x)).join('-+-')
  return [line(cols), sep, ...body.map(line)].join('\n')
}

const db = await PGlite.create()
let fail = 0, filled = 0, ran = 0
for (const l of lessons) {
  if (l.lang !== 'sql') continue
  ran++
  let out = '', err = null
  try {
    try { await db.exec('rollback') } catch { /* no open transaction */ }
    await db.exec('drop schema if exists lesson cascade; create schema lesson; set search_path to lesson;')
    const blocks = []
    for (const stmt of splitStatements(l.code)) {
      const r = await db.query(stmt)
      if (r.fields && r.fields.length) blocks.push(fmt(r.rows, r.fields))
    }
    out = blocks.join('\n\n')
  } catch (e) { err = e.message }
  if (err) { fail++; console.log('SQL ERROR', l.key, l.topic, '->', err); continue }
  if (!l.expected) { l.expected = out; filled++; console.log('FILLED  ', l.key, l.topic, '=>', JSON.stringify(out.slice(0, 70))) }
  else if (l.expected !== out) { fail++; console.log('MISMATCH', l.key, l.topic, '\n  expected', JSON.stringify(l.expected), '\n  actual  ', JSON.stringify(out)) }
  else console.log('ok      ', l.key, l.topic)
}
await db.close()
if (write) fs.writeFileSync(file, JSON.stringify(lessons, null, 1) + '\n')
console.log(`\n${ran} sql lessons, ${filled} filled, ${fail} problems`)
process.exit(fail ? 1 : 0)
