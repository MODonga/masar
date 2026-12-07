#!/usr/bin/env node
// Runs every lesson that needs a live engine (Redis, MongoDB, Odoo shell, Odoo XML-RPC)
// and compares the recorded `expected` with a fresh run. Exits 1 on any mismatch,
// so a CI job fails the build instead of only logging.
//
//   node scripts/verify-engines.mjs [--require-all] [--only=redis,mongo,odoo-shell,odoo-rpc]
//
// Environment (defaults point at a local install):
//   REDIS_ADDR   host:port                       default 127.0.0.1:6379
//   MONGO_URI    mongodb://host:port             default mongodb://127.0.0.1:27017
//   MONGOSH_BIN  path to mongosh                 default mongosh
//   ODOO_SHELL   shell command that runs `odoo shell` and reads the script from stdin
//   PYTHON_BIN   python for the XML-RPC lessons  default python3
//
// --require-all turns "engine not configured / not reachable" into a failure (used in CI).
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const REDIS_ADDR = process.env.REDIS_ADDR || '127.0.0.1:6379'
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017'
const MONGOSH_BIN = process.env.MONGOSH_BIN || 'mongosh'
const ODOO_SHELL = process.env.ODOO_SHELL || ''
const PYTHON_BIN = process.env.PYTHON_BIN || 'python3'

const argv = process.argv.slice(2)
const requireAll = argv.includes('--require-all')
const onlyArg = argv.find(a => a.startsWith('--only='))
const only = onlyArg ? new Set(onlyArg.slice(7).split(',').map(s => s.trim())) : null

const lessons = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))

// ---------- redis (a tiny RESP client: no redis-cli needed on the runner) ----------
function tokens(line) {
  const out = []
  const re = /"((?:[^"\\]|\\.)*)"|(\S+)/g
  let m
  while ((m = re.exec(line))) out.push(m[1] !== undefined ? m[1].replace(/\\(.)/g, '$1') : m[2])
  return out
}
const encode = t => '*' + t.length + '\r\n' + t.map(x => '$' + Buffer.byteLength(x) + '\r\n' + x + '\r\n').join('')

function parseOne(buf) {
  if (!buf.length) return null
  const tag = String.fromCharCode(buf[0])
  const nl = buf.indexOf('\r\n')
  if (nl < 0) return null
  const head = buf.slice(1, nl).toString()
  if (tag === '+' || tag === '-' || tag === ':') return { value: { t: tag, v: head }, rest: buf.slice(nl + 2) }
  if (tag === '$') {
    const n = Number(head)
    if (n === -1) return { value: { t: '$', v: null }, rest: buf.slice(nl + 2) }
    if (buf.length < nl + 2 + n + 2) return null
    return { value: { t: '$', v: buf.slice(nl + 2, nl + 2 + n).toString() }, rest: buf.slice(nl + 2 + n + 2) }
  }
  if (tag === '*') {
    const n = Number(head)
    const items = []
    let rest = buf.slice(nl + 2)
    for (let i = 0; i < n; i++) {
      const p = parseOne(rest)
      if (!p) return null
      items.push(p.value)
      rest = p.rest
    }
    return { value: { t: '*', v: items }, rest }
  }
  throw new Error('unexpected RESP byte: ' + tag)
}

// redis-cli --raw prints: simple/bulk -> value, integer -> number, nil -> empty line,
// array -> one line per item. Recorded outputs follow exactly this shape.
function format(v) {
  if (v.t === '-') return '(error) ' + v.v + '\n'
  if (v.t === '*') return v.v.map(format).join('')
  if (v.t === '$') return (v.v === null ? '' : v.v) + '\n'
  return v.v + '\n'
}

function redisRun(code) {
  const [host, port] = REDIS_ADDR.split(':')
  const cmds = code.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(tokens)
  return new Promise((resolve, reject) => {
    const sock = net.createConnection({ host, port: Number(port) })
    let buf = Buffer.alloc(0)
    let out = ''
    let i = 0
    let done = false
    const finish = () => { if (!done) { done = true; sock.end(); resolve(out) } }
    sock.setTimeout(20000, () => { sock.destroy(); reject(new Error('redis timeout')) })
    sock.on('error', e => { if (!done) { done = true; reject(e) } })
    sock.on('connect', () => sock.write(encode(cmds[i++])))
    sock.on('data', d => {
      buf = Buffer.concat([buf, d])
      for (;;) {
        const p = parseOne(buf)
        if (!p) break
        buf = p.rest
        out += format(p.value)
        if (i < cmds.length) sock.write(encode(cmds[i++]))
        else return finish()
      }
    })
    sock.on('end', finish)
  })
}

// ---------- mongodb ----------
function mongoRun(code) {
  const f = path.join(os.tmpdir(), 'masar-mongo-' + process.pid + '-' + Date.now() + '.js')
  fs.writeFileSync(f, code)
  try {
    return execFileSync(MONGOSH_BIN, ['--quiet', '--norc', MONGO_URI, f], { encoding: 'utf8', timeout: 120000 })
  } finally {
    fs.unlinkSync(f)
  }
}

// ---------- odoo shell (stdin) and odoo xml-rpc (python) ----------
const odooShellRun = code => execFileSync('/bin/sh', ['-c', ODOO_SHELL], { input: code, encoding: 'utf8', timeout: 180000 })
function pythonRun(code) {
  const f = path.join(os.tmpdir(), 'masar-py-' + process.pid + '-' + Date.now() + '.py')
  fs.writeFileSync(f, code)
  try {
    return execFileSync(PYTHON_BIN, [f], { encoding: 'utf8', timeout: 120000, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } })
  } finally {
    fs.unlinkSync(f)
  }
}

function engineOf(l) {
  if (l.lang === 'redis') return 'redis'
  if (l.lang === 'mongo') return 'mongo'
  if (l.trackSlug === 'odoo' && /shell/i.test(l.executedWith || '')) return 'odoo-shell'
  if (l.trackSlug === 'odoo' && /server/i.test(l.executedWith || '') && l.lang === 'python') return 'odoo-rpc'
  return null
}

const ready = {
  redis: true,
  mongo: true,
  'odoo-shell': Boolean(ODOO_SHELL),
  'odoo-rpc': true,
}

const tally = { ok: 0, fail: 0, skip: 0 }
const problems = []
const jobs = lessons.filter(l => l.status === 'published').map(l => ({ l, engine: engineOf(l) })).filter(x => x.engine)
  .filter(x => !only || only.has(x.engine))

for (const { l, engine } of jobs) {
  if (!ready[engine]) {
    tally.skip++
    problems.push('SKIP ' + l.key + ' (' + engine + ' not configured)')
    continue
  }
  let out = ''
  try {
    if (engine === 'redis') out = await redisRun(l.code)
    else if (engine === 'mongo') out = mongoRun(l.code)
    else if (engine === 'odoo-shell') out = odooShellRun(l.code)
    else out = pythonRun(l.code)
  } catch (e) {
    tally.fail++
    problems.push('FAIL ' + l.key + ' (' + engine + '): ' + String(e.stderr || e.message).slice(0, 300))
    continue
  }
  if (out === l.expected) {
    tally.ok++
    console.log('ok   ' + l.key + '  ' + engine)
  } else {
    tally.fail++
    problems.push('MISMATCH ' + l.key + ' (' + engine + ')\n  recorded: ' + JSON.stringify(l.expected) + '\n  fresh   : ' + JSON.stringify(out))
    console.log('FAIL ' + l.key + '  ' + engine)
  }
}

console.log('')
for (const p of problems) console.log(p)
console.log('')
console.log('checked ' + jobs.length + ' lessons: ' + tally.ok + ' match, ' + tally.fail + ' mismatch/error, ' + tally.skip + ' skipped')
if (tally.fail || (requireAll && tally.skip)) {
  console.log('RESULT: FAILED')
  process.exit(1)
}
console.log('RESULT: every engine lesson matches its recorded output')
