// Runs every lesson's PHP example for real and checks the stored expected output.
// Usage: node content-src/run_lessons.mjs [--write]   (--write fills empty expected outputs)
import { PhpNode } from 'php-wasm/PhpNode'
import fs from 'node:fs'
const file = 'content/lessons.json'
const lessons = JSON.parse(fs.readFileSync(file, 'utf8'))
const write = process.argv.includes('--write')
let fail = 0, filled = 0
for (const l of lessons) {
  if ((l.lang ?? 'php') !== 'php') continue
  const php = new PhpNode()
  let out = ''
  php.addEventListener('output', e => { out += (e.detail ?? []).join('') })
  const exit = await php.run(l.code)
  if (exit !== 0) { fail++; console.log('PHP ERROR', l.key, l.topic, 'exit', exit) ; continue }
  if (!l.expected) { l.expected = out; filled++; console.log('FILLED  ', l.key, l.topic, '=>', JSON.stringify(out.slice(0, 70))) }
  else if (l.expected !== out) { fail++; console.log('MISMATCH', l.key, l.topic, '\n  expected', JSON.stringify(l.expected), '\n  actual  ', JSON.stringify(out)) }
  else console.log('ok      ', l.key, l.topic)
}
if (write) fs.writeFileSync(file, JSON.stringify(lessons, null, 1) + '\n')
console.log(`\n${lessons.length} lessons, ${filled} filled, ${fail} problems`)
process.exit(fail ? 1 : 0)
