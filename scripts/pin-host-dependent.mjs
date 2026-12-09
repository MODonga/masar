// Some lessons print values that differ between machines: a Python/OpenSSL default name, the
// default openssl subject format, or a timestamp rendered through the JS Date object (which carries
// the runner's timezone). They pass locally and fail in CI. This script pins them to output that is
// identical everywhere. It runs as part of every content merge, so a part file built before the
// rule landed cannot put the old form back.
import fs from 'node:fs'
import path from 'node:path'
const dir = 'content-src/parts'
const realign = (p, l) => {
  for (const q of (p.questions || []).filter(x => x.lessonKey === l.key && x.kind === 'output')) {
    const want = l.expected.replace(/\n+$/, '')
    if (q.options[q.correctIndex] === want) continue
    const at = q.options.findIndex(o => typeof o === 'string' && o.replace(/\n+$/, '') === want)
    if (at >= 0) { q.options[at] = want; q.correctIndex = at } else { q.options[q.correctIndex] = want }
  }
}
const PINS = {
  'pentesting/4/0/9': {
    code: 'import ssl\nctx = ssl.create_default_context()\nprint(ctx.verify_mode.name)\nprint(ctx.check_hostname)\nprint(ssl.TLSVersion.TLSv1_2.name)',
    expected: 'CERT_REQUIRED\nTrue\nTLSv1_2\n',
  },
  'devops/3/0/10': {
    code: "openssl req -x509 -newkey rsa:2048 -nodes -keyout k.pem -out c.pem \\\n  -days 30 -subj '/CN=masar.local' >/dev/null 2>&1\nsub=$(openssl x509 -in c.pem -noout -subject -nameopt RFC2253 | sed 's/^subject=//')\nbits=$(openssl x509 -in c.pem -noout -text | grep -c 'Public-Key: (2048 bit)')\necho \"$sub\"\necho \"$bits\"",
    expected: 'CN=masar.local\n1\n',
  },
  'data-engineering/3/0/10': {
    code: "create table events (id int, happened_at timestamp);\ninsert into events values (1,'2026-01-10 10:00'),(2,'2026-01-12 09:00');\nselect id, to_char(happened_at, 'YYYY-MM-DD') as day,\n  to_char(happened_at + interval '7 days', 'YYYY-MM-DD') as plus_week\nfrom events order by id;",
    expected: 'id | day        | plus_week\n---+------------+-----------\n1  | 2026-01-10 | 2026-01-17\n2  | 2026-01-12 | 2026-01-19',
  },
}
// Every output question must carry its lesson's recorded output, byte for byte apart from the
// trailing newline the runner strips. Part builders regenerate the option in different ways, so it
// is realigned here on every merge.
let realigned = 0
let touched = 0
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) {
  const p = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
  let dirty = false
  for (const l of (p.lessons || [])) {
    if (typeof l.expected !== 'string' || !l.expected) continue
    const want = l.expected.replace(/\n+$/, '')
    for (const q of (p.questions || []).filter(x => x.lessonKey === l.key && x.kind === 'output')) {
      if (q.options[q.correctIndex] === want) continue
      const at = q.options.findIndex(o => typeof o === 'string' && o.replace(/\n+$/, '') === want)
      if (at >= 0) { q.options[at] = want; q.correctIndex = at } else { q.options[q.correctIndex] = want }
      realigned++; dirty = true
    }
  }
  for (const [key, pin] of Object.entries(PINS)) {
    const l = (p.lessons || []).find(x => x.key === key)
    if (!l) continue
    if (l.code === pin.code && l.expected === pin.expected) continue
    l.code = pin.code; l.expected = pin.expected; realign(p, l); dirty = true; touched++
    console.log('pinned', key, 'in', f)
  }
  if (dirty) fs.writeFileSync(path.join(dir, f), JSON.stringify(p, null, 1) + '\n')
}
console.log(touched ? `pinned ${touched} lesson(s)` : 'no host-dependent lesson needed pinning')
console.log(`output questions realigned: ${realigned}`)
