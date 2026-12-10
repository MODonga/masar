// Standalone verifier for ONE parts file. No project files needed.
// usage: node verify_part.mjs parts/your-name.json [--write]
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const file = process.argv[2]
const write = process.argv.includes('--write')
if (!file) { console.error('usage: node verify_part.mjs parts/<name>.json [--write]'); process.exit(2) }
// --run-only: the file is a plain lessons array (content/lessons.json), so skip the structure and
// question checks that need a part file and only re-run each lesson's code. --lang narrows it to one
// language, which is what the CI matrix does.
const runOnly = process.argv.includes('--run-only')
const langArg = process.argv.includes('--lang') ? process.argv[process.argv.indexOf('--lang') + 1] : null
// Reading lessons cite a page instead of running code, so the leg needs the registry the slugs point
// into. --run-only reads content/lessons.json, which has no registry, so it is passed explicitly.
const sourcesArg = process.argv.includes('--sources') ? process.argv[process.argv.indexOf('--sources') + 1] : null
const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
const part = runOnly ? { lessons: Array.isArray(raw) ? raw : (raw.lessons ?? []) } : raw
let lessons = part.lessons ?? []
if (langArg) lessons = lessons.filter(l => l.lang === langArg)
// A lesson recorded against a real engine (pyspark, Odoo, Redis, MongoDB) cannot run in a plain
// runner; the engine jobs own those. Everything else must reproduce its recorded output exactly.
const ENGINE = /pyspark|odoo|redis|mongo/i
const engineSkipped = []
if (runOnly) lessons = lessons.filter(l => {
  if (ENGINE.test(l.executedWith || '')) { engineSkipped.push(l.key); return false }
  return true
})
const questions = runOnly ? [] : (part.questions ?? [])
const sources = runOnly ? [] : (part.sources ?? [])
const phases = runOnly ? [] : (part.phases ?? [])
let bad = 0
const fail = (where, msg) => { bad++; console.log('FAIL', where, '->', msg) }

// ---------- structure ----------
const itemByKey = new Map()
if (!runOnly) {
const slugs = new Set(sources.map(s => s.slug))
for (const s of sources) {
  if (!s.slug || !s.url || !s.pageTitle) fail('source ' + (s.slug || '?'), 'needs slug, url, pageTitle')
  if (!String(s.url).startsWith('https://')) fail('source ' + s.slug, 'url must be https')
  if (s.httpStatus !== 200) fail('source ' + s.slug, 'httpStatus must be 200 (fetch it again)')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.checkedAt || '')) fail('source ' + s.slug, 'checkedAt must be YYYY-MM-DD')
  if (!['official-docs', 'official-standard', 'university-course', 'industry-practice'].includes(s.kind)) fail('source ' + s.slug, 'kind must be official-docs, official-standard, university-course or industry-practice')
}
for (const ph of phases) {
  for (let gi = 0; gi < ph.topics.length; gi++) {
    const items = ph.topics[gi].items ?? []
    for (let ii = 0; ii < items.length; ii++) {
      const key = (ph.track || 'backend') + '/' + ph.order + '/' + gi + '/' + ii
      itemByKey.set(key, items[ii])
      if (items[ii].source && !slugs.has(items[ii].source)) fail('topic ' + key, 'source slug not in this part: ' + items[ii].source)
    }
  }
}
const lessonKeys = new Set()
for (const l of lessons) {
  if (lessonKeys.has(l.key)) fail('lesson ' + l.key, 'duplicate key')
  lessonKeys.add(l.key)
  const item = itemByKey.get(l.key)
  if (!item) fail('lesson ' + l.key, 'key does not match any topic in this part (track/phase/group/item)')
  else {
    if (item.name !== l.topic) fail('lesson ' + l.key, 'topic must equal the topic name exactly: ' + item.name)
    if ((item.source || null) !== (l.sourceSlug || null)) fail('lesson ' + l.key, 'sourceSlug must equal the topic source')
  }
  if (!l.trackSlug) fail('lesson ' + l.key, 'missing trackSlug')
  else if (l.key.split('/')[0] !== l.trackSlug) fail('lesson ' + l.key, 'trackSlug ' + l.trackSlug + ' does not match the key')
  if (!Number.isInteger(l.phaseOrder)) fail('lesson ' + l.key, 'missing phaseOrder (integer)')
  else if (Number(l.key.split('/')[1]) !== l.phaseOrder) fail('lesson ' + l.key, 'phaseOrder ' + l.phaseOrder + ' does not match the key')
  if (!['published', 'draft'].includes(l.status)) fail('lesson ' + l.key, 'status must be published or draft')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(l.checkedAt ?? '')) fail('lesson ' + l.key, 'checkedAt must be YYYY-MM-DD')
  if (l.browserWaitMs !== undefined && (typeof l.browserWaitMs !== 'number' || l.browserWaitMs < 0 || l.browserWaitMs > 5000)) fail('lesson ' + l.key, 'browserWaitMs must be a number of milliseconds between 0 and 5000')
  if (l.browserInput !== undefined && typeof l.browserInput !== 'string') fail('lesson ' + l.key, 'browserInput must be a string')
  if (l.browserFiles !== undefined && (typeof l.browserFiles !== 'object' || Array.isArray(l.browserFiles))) fail('lesson ' + l.key, 'browserFiles must be an object of path -> file content')
  if (l.lang === 'next') {
    if (!l.nextFiles || typeof l.nextFiles !== 'object' || Array.isArray(l.nextFiles) || !Object.keys(l.nextFiles).length) fail('lesson ' + l.key, 'a next lesson needs nextFiles: an object of app-relative path -> file content')
    if (!['text', 'status', 'header', 'build', 'first-chunk'].includes(l.nextRead || 'text')) fail('lesson ' + l.key, 'nextRead must be text, status, header, build or first-chunk')
    if (['text', 'first-chunk'].includes(l.nextRead || 'text') && !l.nextSelect) fail('lesson ' + l.key, 'nextRead ' + (l.nextRead || 'text') + ' needs nextSelect, the id of the element to read')
    for (const [rel, body] of Object.entries(l.nextFiles)) {
      const okText = typeof body === 'string'
      const okBinary = body && typeof body === 'object' && typeof body.base64 === 'string'
      if (!okText && !okBinary) fail('lesson ' + l.key, 'nextFiles[' + rel + '] must be a string, or an object {base64} for a binary file')
    }
    if (l.nextRead === 'header' && !l.nextHeader) fail('lesson ' + l.key, 'nextRead header needs nextHeader')
  }
  if (!['php', 'sql', 'js', 'ts', 'react', 'browser', 'next', 'python', 'bash', 'csharp', 'redis', 'mongo', 'reading'].includes(l.lang)) fail('lesson ' + l.key, 'lang must be php, sql, js, ts, react, browser, next, python, bash, csharp, redis, mongo or reading')
  if (l.lang === 'reading') {
    // A reading lesson teaches a page, not an API. It carries no code and no recorded output, and the
    // schema refuses both so it can never be counted as a runnable lesson that passed.
    if (l.code) fail('lesson ' + l.key, 'a reading lesson carries no code')
    if (l.expected) fail('lesson ' + l.key, 'a reading lesson carries no expected output')
    if (!Array.isArray(l.sections) || l.sections.length < 2) fail('lesson ' + l.key, 'a reading lesson needs at least 2 sections')
    for (const [i, sec] of (l.sections ?? []).entries()) {
      if (!sec.heading || String(sec.heading).trim().length < 3) fail('lesson ' + l.key, 'section ' + i + ' needs a heading')
      if (!sec.body || String(sec.body).trim().length < 40) fail('lesson ' + l.key, 'section ' + i + ' body is too short to teach anything')
      if (!Array.isArray(sec.quotes) || !sec.quotes.length) fail('lesson ' + l.key, 'section ' + i + ' needs at least one quote from the source')
    }
  }
  if (l.lang !== 'reading') {
    if ((l.explanation || '').split('\n').filter(x => x.trim()).length < 2) fail('lesson ' + l.key, 'explanation must be two lines')
    if (!l.code || l.code.length < 10) fail('lesson ' + l.key, 'code missing')
  }
  if (!l.exercise || l.exercise.length < 20) fail('lesson ' + l.key, 'exercise too short')
  if (!Array.isArray(l.passCheck) || l.passCheck.length < 2) fail('lesson ' + l.key, 'passCheck needs 2 items')
  if (!(l.estMinutes > 0)) fail('lesson ' + l.key, 'estMinutes must be > 0')
  const longest = Math.max(...String(l.code).split('\n').map(x => x.length))
  if (longest > 80) fail('lesson ' + l.key, 'a code line is longer than 80 chars (' + longest + ')')
}

// ---------- run PHP examples ----------
const phpLessons = lessons.filter(l => l.lang === 'php' && l.status === 'published')
if (phpLessons.length) {
  let PhpNode
  try { ({ PhpNode } = await import('php-wasm/PhpNode')) } catch { fail('setup', 'php-wasm not installed: npm i php-wasm@0.2.0'); }
  if (PhpNode) {
    for (const l of phpLessons) {
      const php = new PhpNode()
      let out = ''
      php.addEventListener('output', e => { out += (e.detail ?? []).join('') })
      const exit = await php.run(l.code)
      if (exit !== 0) { fail('php ' + l.key, 'exit ' + exit); continue }
      if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('php ' + l.key, 'no expected output yet (run with --write)') }
      else if (l.expected !== out) fail('php ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
      else console.log('ok php ', l.key)
    }
  }
}
}

// ---------- run SQL examples (PostgreSQL 19) ----------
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
  return [line(cols), w.map(x => '-'.repeat(x)).join('-+-'), ...body.map(line)].join('\n')
}
const sqlLessons = lessons.filter(l => l.lang === 'sql' && l.status === 'published')
if (sqlLessons.length) {
  let PGlite
  try { ({ PGlite } = await import('@electric-sql/pglite')) } catch { fail('setup', 'pglite not installed: npm i @electric-sql/pglite@0.6.1'); }
  if (PGlite) {
    const db = await PGlite.create()
    for (const l of sqlLessons) {
      let out = ''
      try {
        try { await db.exec('rollback') } catch {}
        await db.exec('drop schema if exists lesson cascade; create schema lesson; set search_path to lesson;')
        const blocks = []
        for (const stmt of splitStatements(l.code)) {
          const r = await db.query(stmt)
          if (r.fields && r.fields.length) blocks.push(fmt(r.rows, r.fields))
        }
        out = blocks.join('\n\n')
      } catch (e) { fail('sql ' + l.key, e.message); continue }
      if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('sql ' + l.key, 'no expected output yet (run with --write)') }
      else if (l.expected !== out) fail('sql ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
      else console.log('ok sql ', l.key)
    }
    await db.close()
  }
}

// ---------- run JavaScript examples (node) ----------
const jsLessons = lessons.filter(l => l.lang === 'js' && l.status === 'published')
// The temp file lives inside the project's node_modules so a bare import in a lesson (jsdom, for
// example) resolves exactly as it does for the ts leg; ESM ignores NODE_PATH and walks up from the
// file instead.
const jsWorkBase = path.join(process.cwd(), 'node_modules', '.verify')
fs.mkdirSync(jsWorkBase, { recursive: true })
for (const l of jsLessons) {
  const dir = fs.mkdtempSync(path.join(jsWorkBase, 'js-'))
  const f = path.join(dir, 'main.mjs')
  fs.writeFileSync(f, l.code)
  let out = ''
  try { out = execFileSync(process.execPath, [f], { encoding: 'utf8', timeout: 15000 }) }
  catch (e) { fail('js ' + l.key, 'exit ' + (e.status ?? 'error') + ': ' + String(e.stderr || e.message).slice(0, 160)); continue }
  if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('js ' + l.key, 'no expected output yet (run with --write)') }
  else if (l.expected !== out) fail('js ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
  else console.log('ok js  ', l.key)
}

// ---------- run Python examples (python3) ----------
const pyLessons = lessons.filter(l => l.lang === 'python' && l.status === 'published')
for (const l of pyLessons) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'masar-py-'))
  const f = path.join(dir, 'main.py')
  fs.writeFileSync(f, l.code)
  let out = ''
  try { out = execFileSync('python3', [f], { encoding: 'utf8', timeout: 60000, env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUNBUFFERED: '1' } }) }
  catch (e) { fail('py ' + l.key, 'exit ' + (e.status ?? 'error') + ': ' + String(e.stderr || e.message).slice(0, 160)); continue }
  if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('py ' + l.key, 'no expected output yet (run with --write)') }
  else if (l.expected !== out) fail('py ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
  else console.log('ok python', l.key)
}

// ---------- run Bash examples (plain bash, like a terminal) ----------
const shLessons = lessons.filter(l => l.lang === 'bash' && l.status === 'published')
for (const l of shLessons) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'masar-sh-'))
  const f = path.join(dir, 'main.sh')
  fs.writeFileSync(f, l.code)
  let out = ''
  try { out = execFileSync('bash', [f], { encoding: 'utf8', timeout: 60000, cwd: dir, env: { ...process.env, LC_ALL: 'C.UTF-8' } }) }
  catch (e) { fail('sh ' + l.key, 'exit ' + (e.status ?? 'error') + ': ' + String(e.stderr || e.message).slice(0, 160)); continue }
  if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('sh ' + l.key, 'no expected output yet (run with --write)') }
  else if (l.expected !== out) fail('sh ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
  else console.log('ok bash  ', l.key)
}

// ---------- run C# examples (dotnet) ----------
const csLessons = lessons.filter(l => l.lang === 'csharp' && l.status === 'published')
if (csLessons.length) {
  let dotnetOk = true
  try { execFileSync('dotnet', ['--version'], { encoding: 'utf8', timeout: 60000 }) } catch { dotnetOk = false }
  if (!dotnetOk) fail('csharp', 'no dotnet on this machine: install .NET SDK 9 (dotnet --version) before checking C# lessons')
  const proj = fs.mkdtempSync(path.join(os.tmpdir(), 'masar-cs-'))
  if (dotnetOk) fs.writeFileSync(path.join(proj, 'app.csproj'), `
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net9.0</TargetFramework>
    <Nullable>disable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
`)
  for (const l of csLessons) {
    if (!dotnetOk) break
    fs.writeFileSync(path.join(proj, 'Program.cs'), l.code)
    let out = ''
    try { out = execFileSync('dotnet', ['run', '--project', proj, '-v', 'q', '--nologo'], { encoding: 'utf8', timeout: 180000 }) }
    catch (e) { fail('cs ' + l.key, 'exit ' + (e.status ?? 'error') + ': ' + String(e.stderr || e.message).slice(0, 200)); continue }
    if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('cs ' + l.key, 'no expected output yet (run with --write)') }
    else if (l.expected !== out) fail('cs ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
    else console.log('ok csharp', l.key)
  }
}

// ---------- run TypeScript examples (tsx) ----------
const tsLessons = lessons.filter(l => l.lang === 'ts' && l.status === 'published')
const nodePath = process.env.NODE_PATH || path.resolve('node_modules')
// temp project lives inside the project's node_modules so imports (react, @nestjs/*, jsdom) resolve
const workBase = path.join(process.cwd(), 'node_modules', '.verify')
fs.mkdirSync(workBase, { recursive: true })
const tsconfig = { compilerOptions: { target: 'es2022', module: 'esnext', moduleResolution: 'bundler', experimentalDecorators: true, emitDecoratorMetadata: true, strict: false } }
for (const l of tsLessons) {
  const dir = fs.mkdtempSync(path.join(workBase, 'ts-'))
  const f = path.join(dir, 'main.ts')
  fs.writeFileSync(f, l.code)
  fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify(tsconfig))
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ type: 'module' }))
  let out = ''
  try { out = execFileSync('npx', ['--yes', 'tsx', f], { encoding: 'utf8', timeout: 90000, cwd: dir, env: { ...process.env, NODE_PATH: nodePath } }) }
  catch (e) { fail('ts ' + l.key, 'exit ' + (e.status ?? 'error') + ': ' + String(e.stderr || e.message).slice(0, 200)); continue }
  if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('ts ' + l.key, 'no expected output yet (run with --write)') }
  else if (l.expected !== out) fail('ts ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
  else console.log('ok ts  ', l.key)
}

// ---------- run browser examples (real Chromium via Playwright) ----------
// A lesson with lang "browser" carries an HTML document in `code`. It runs in a real headless
// Chromium page, and the recorded `expected` is the console output it prints, line for line. This is
// the leg that can execute layout, container queries, matchMedia and anything else jsdom cannot
// compute; the page viewport is fixed at 1280x720 so measurements are the same on every machine.
const browserLessons = lessons.filter(l => l.lang === 'browser' && l.status === 'published')
if (browserLessons.length) {
  let chromium
  try { ({ chromium } = await import('playwright')) } catch { fail('setup', 'playwright not installed: npm i playwright') }
  if (chromium) {
    const http = await import('node:http')
    // Lessons are served over http from 127.0.0.1, not about:blank: a service worker cannot register on
    // an opaque origin, and a real origin is what the lessons are about. `browserFiles` lets a lesson
    // ship extra files (a sw.js, a JSON fixture) next to its document.
    let served = { html: '', files: {} }
    const server = http.createServer((req, res) => {
      const url = (req.url || '/').split('?')[0]
      if (url === '/' || url === '/index.html') {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
        res.end(served.html)
        return
      }
      const body = served.files[url]
      if (body === undefined) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return }
      const type = url.endsWith('.js') ? 'text/javascript' : url.endsWith('.css') ? 'text/css' : url.endsWith('.json') ? 'application/json' : 'text/plain'
      res.writeHead(200, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store' })
      res.end(body)
    })
    await new Promise(r => server.listen(0, '127.0.0.1', r))
    const port = server.address().port
    const browser = await chromium.launch()
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } })
    for (const l of browserLessons) {
      served = { html: l.code, files: l.browserFiles || {} }
      const page = await ctx.newPage()
      const lines = []
      page.on('console', m => lines.push(m.text()))
      page.on('pageerror', e => lines.push('ERROR ' + e.message))
      try {
        await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'load' })
        // Real input, for lessons that measure interaction (INP). "selector:css" clicks the element,
        // anything else is evaluated in the page, so a lesson can synthesise a keypress or a scroll.
        if (l.browserInput) {
          const spec = String(l.browserInput)
          if (spec.startsWith('selector:')) await page.click(spec.slice('selector:'.length))
          else await page.evaluate(spec)
        }
        // A layout-shift or paint entry can land after load; the wait is per lesson so a timing lesson
        // can ask for more time without slowing every other lesson down.
        await page.waitForTimeout(Number(l.browserWaitMs ?? 250))
      } catch (e) { await page.close(); fail('browser ' + l.key, String(e.message).slice(0, 200)); continue }
      await page.close()
      const out = lines.length ? lines.join('\n') + '\n' : ''
      if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('browser ' + l.key, 'no expected output yet (run with --write)') }
      else if (l.expected !== out) fail('browser ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
      else console.log('ok browser', l.key)
    }
    await browser.close()
    await new Promise(r => server.close(r))
  }
}

// ---------- run Next.js lessons (a real production build, served, then read back) ----------
// A lesson with lang "next" carries `nextFiles` (path -> file content, at least one route), and the
// recorded expected is what the running app returns: rendered text of `nextSelect`, a status code, a
// header value, or the build's own verdict. Turbopack cannot resolve `next` through a symlinked
// node_modules outside the workspace root, so the build always runs webpack, which is also what the
// platform's own build uses. Each lesson gets its own temp app and its own hard timeouts.
const nextLessons = lessons.filter(l => l.lang === 'next' && l.status === 'published')
if (nextLessons.length) {
  const { spawn } = await import('node:child_process')
  const net = await import('node:net')
  const os = await import('node:os')
  const here = path.dirname(new URL(import.meta.url).pathname)
  const fixture = path.resolve(here, 'next-fixture')
  const repoModules = path.resolve(here, '..', 'node_modules')
  const freePort = () => new Promise(resolve => {
    const srv = net.createServer()
    srv.listen(0, '127.0.0.1', () => { const p = srv.address().port; srv.close(() => resolve(p)) })
  })
  const copy = (from, to) => {
    fs.mkdirSync(to, { recursive: true })
    for (const e of fs.readdirSync(from, { withFileTypes: true })) {
      const a = path.join(from, e.name), b = path.join(to, e.name)
      if (e.isDirectory()) copy(a, b)
      else fs.copyFileSync(a, b)
    }
  }
  const waitForPort = async (port, ms) => {
    const until = Date.now() + ms
    while (Date.now() < until) {
      const ok = await new Promise(resolve => {
        const s = net.connect(port, '127.0.0.1')
        s.once('connect', () => { s.destroy(); resolve(true) })
        s.once('error', () => { s.destroy(); resolve(false) })
      })
      if (ok) return true
      await new Promise(r => setTimeout(r, 250))
    }
    return false
  }
  // Text of one element, read to its real closing tag. A naive "<([\s\S]*?)<" stops at the first
  // "<", and React puts an empty comment between a static child and a dynamic one, so that version
  // silently recorded half the text. This finds the element itself (by id or by tag), reads to the
  // matching close, drops the comment separators and decodes the entities React escapes. It fails
  // loudly instead of recording a partial value: a truncated expected that reproduces is worse than
  // no expected at all, because the plain pass agrees with it.
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const extractText = (html, sel) => {
    const byId = sel.startsWith('#')
    const id = byId ? sel.slice(1) : null
    let tag, openRe
    if (byId) {
      const withId = new RegExp('<([a-zA-Z][a-zA-Z0-9]*)\\b[^>]*\\bid="' + escapeRe(id) + '"', 'i').exec(html)
      if (!withId) return { error: 'nextSelect ' + sel + ' is not in the rendered page' }
      tag = withId[1]
      openRe = new RegExp('<' + tag + '\\b[^>]*\\bid="' + escapeRe(id) + '"[^>]*>', 'i')
    } else {
      tag = sel
      openRe = new RegExp('<' + tag + '\\b[^>]*>', 'i')
    }
    const open = openRe.exec(html)
    if (!open) return { error: 'nextSelect ' + sel + ' is not in the rendered page' }
    const start = open.index + open[0].length
    const close = html.indexOf('</' + tag, start)
    if (close === -1) return { error: 'the element ' + sel + ' never closes in the rendered page, so its text cannot be recorded whole' }
    let inner = html.slice(start, close)
    const hadComment = /<!--/.test(inner)
    inner = inner.replace(/<!--[\s\S]*?-->/g, '')
    const text = inner
      .replace(/<[^>]+>/g, ' ')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim()
    if (hadComment && !text) return { error: 'the element ' + sel + ' rendered only React separators and no text' }
    return { text }
  }
  for (const l of nextLessons) {
    // Outside the repo on purpose: a temp app inside it is resolved against the repo's own lockfile
    // and workspace root, and webpack then fails on the fixture's page.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'next-lesson-'))
    copy(fixture, dir)
    fs.symlinkSync(repoModules, path.join(dir, 'node_modules'), 'dir')
    for (const [rel, body] of Object.entries(l.nextFiles)) {
      const target = path.join(dir, rel)
      fs.mkdirSync(path.dirname(target), { recursive: true })
      // {base64} entries are real bytes: an image, a font, anything next/image or next/font needs to
      // see on disk rather than a data URL typed into a page.
      fs.writeFileSync(target, typeof body === 'string' ? body : Buffer.from(body.base64, 'base64'))
    }
    const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NODE_ENV: 'production' }
    let built = true, buildOut = ''
    try {
      buildOut = execFileSync('npx', ['next', 'build', '--webpack'], { cwd: dir, encoding: 'utf8', timeout: 180000, env, stdio: ['ignore', 'pipe', 'pipe'] })
    } catch (e) {
      built = false
      buildOut = String((e.stdout || '') + (e.stderr || e.message))
    }
    let out = null
    if (l.nextRead === 'build') {
      out = built ? 'build ok\n' : 'build failed\n'
    } else if (!built) {
      fail('next ' + l.key, 'build failed: ' + buildOut.split('\n').filter(Boolean).slice(-3).join(' | ').slice(0, 200))
      continue
    } else {
      const port = await freePort()
      const child = spawn('npx', ['next', 'start', '-p', String(port)], { cwd: dir, env, detached: true, stdio: 'ignore' })
      try {
        const up = await waitForPort(port, 30000)
        if (!up) { fail('next ' + l.key, 'next start did not answer within 30s'); continue }
        const res = await fetch('http://127.0.0.1:' + port + (l.nextRoute || '/'), { redirect: 'manual' })
        if (l.nextRead === 'status') out = String(res.status) + '\n'
        else if (l.nextRead === 'header') out = (res.headers.get(l.nextHeader) ?? '') + '\n'
        else if (l.nextRead === 'first-chunk') {
          // A Suspense fallback is in the first bytes of the stream and is replaced once the boundary
          // resolves, so reading the finished body would never see it. Read the stream as it arrives,
          // stop as soon as the element's text is there, then drop the connection.
          const reader = res.body.getReader()
          let seen = ''
          const deadline = Date.now() + 5000
          const sel = String(l.nextSelect)
          while (Date.now() < deadline && seen.length < 512 * 1024) {
            const { value, done } = await reader.read()
            if (done) break
            seen += Buffer.from(value).toString('utf8')
            if (!extractText(seen, sel).error) break
          }
          try { await reader.cancel() } catch {}
          const got = extractText(seen, sel)
          if (got.error) { fail('next ' + l.key, got.error); continue }
          out = got.text + '\n'
        }
        else {
          const html = await res.text()
          const sel = String(l.nextSelect)
          const got = extractText(html, sel)
          if (got.error) { fail('next ' + l.key, got.error); continue }
          out = got.text + '\n'
        }
      } catch (e) {
        fail('next ' + l.key, String(e.message).slice(0, 200))
      } finally {
        try { process.kill(-child.pid, 'SIGKILL') } catch {}
        fs.rmSync(dir, { recursive: true, force: true })
      }
      if (out === null) continue
    }
    if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('next ' + l.key, 'no expected output yet (run with --write)') }
    else if (l.expected !== out) fail('next ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
    else console.log('ok next   ', l.key)
  }
}

// ---------- run React / TSX examples (tsx + react-dom/server, jsdom available) ----------
const reactLessons = lessons.filter(l => l.lang === 'react' && l.status === 'published')
for (const l of reactLessons) {
  const dir = fs.mkdtempSync(path.join(workBase, 'jsx-'))
  const f = path.join(dir, 'main.tsx')
  fs.writeFileSync(f, l.code)
  fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { ...tsconfig.compilerOptions, jsx: 'react-jsx' } }))
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ type: 'module' }))
  let out = ''
  try { out = execFileSync('npx', ['--yes', 'tsx', f], { encoding: 'utf8', timeout: 90000, cwd: dir, env: { ...process.env, NODE_PATH: nodePath } }) }
  catch (e) { fail('react ' + l.key, 'exit ' + (e.status ?? 'error') + ': ' + String(e.stderr || e.message).slice(0, 200)); continue }
  if (!l.expected) { if (write) { l.expected = out; console.log('FILLED', l.key, JSON.stringify(out.slice(0, 60))) } else fail('react ' + l.key, 'no expected output yet (run with --write)') }
  else if (l.expected !== out) fail('react ' + l.key, 'expected does not match the real output: ' + JSON.stringify(out.slice(0, 80)))
  else console.log('ok react', l.key)
}

// ---------- questions ----------
const byLesson = new Map(lessons.map(l => [l.key, l]))
const qids = new Set()
for (const q of questions) {
  if (qids.has(q.id)) fail('question ' + q.id, 'duplicate id')
  qids.add(q.id)
  const l = byLesson.get(q.lessonKey)
  if (!l) { fail('question ' + q.id, 'lessonKey not in this part'); continue }
  if (q.phaseKey !== q.lessonKey.split('/').slice(0, 2).join('/')) fail('question ' + q.id, 'phaseKey must be track/phase')
  if (!q.prompt || q.prompt.length < 8) fail('question ' + q.id, 'prompt too short')
  if (!q.why || q.why.length < 8) fail('question ' + q.id, 'why too short')
  if (!Array.isArray(q.options) || q.options.length !== 4) fail('question ' + q.id, 'needs exactly 4 options')
  else if (new Set(q.options).size !== 4) fail('question ' + q.id, 'options must be unique')
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) fail('question ' + q.id, 'correctIndex 0..3')
  if (q.kind === 'output' && l.expected && q.options[q.correctIndex] !== l.expected.replace(/\n+$/, '')) fail('question ' + q.id, 'output answer must equal the lesson recorded output')
}
if (!runOnly) for (const l of lessons) {
  const n = questions.filter(q => q.lessonKey === l.key).length
  if (n !== 3) fail('lesson ' + l.key, 'needs exactly 3 questions (has ' + n + ')')
}

if (engineSkipped.length) console.log('\n' + engineSkipped.length + ' lessons need a live engine and are skipped here: ' + engineSkipped.join(', '))
const drafts = lessons.filter(l => l.status === 'draft')
if (drafts.length) console.log('\n' + drafts.length + ' drafts skipped: not re-runnable here (' + drafts.map(l => l.key).join(', ') + ')')
const engineLessons = lessons.filter(l => ['redis', 'mongo'].includes(l.lang) && l.status === 'published')

// ---------- reading lessons: the page is the evidence, so the page is what gets checked ----------
const readingLessons = lessons.filter(l => l.lang === 'reading')
if (readingLessons.length) {
  const registry = new Map()
  for (const s of (sourcesArg ? JSON.parse(fs.readFileSync(sourcesArg, 'utf8')) : (part.sources ?? []))) registry.set(s.slug, s)
  if (!registry.size) {
    fail('reading', readingLessons.length + ' reading lesson(s) but no source registry: pass --sources content/sources.json')
  } else {
    // Numeric character references are decoded first, before the named ones: a page that shows the
    // literal text "&amp;#x27;" must not turn into an apostrophe, while a page that encodes an
    // apostrophe as &#x27; (hex) or &#39; (decimal) has to read as the apostrophe a person sees.
    // Before this, only &#39; was decoded, so a quote containing an apostrophe failed on any page
    // that used the hex form, which is most of the docs sites that escape quotes at all.
    const plain = html => html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(parseInt(d, 10)))
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
      .replace(/\s+/g, ' ')
      // An inline element (code, link, emphasis) leaves a space before the punctuation that follows
      // it, and the same page serves both variants: firebase.google.com and reactnative.dev answered
      // with "Maestro ." on one fetch and "Maestro." on another. The reader sees the same sentence,
      // so the space before punctuation is normalised on both sides. Nothing else about the text is
      // touched: a quote that is not on the page still fails.
      .replace(/\s+([.,;:!?)\]])/g, '$1')
      .trim()
    for (const l of readingLessons) {
      const src = registry.get(l.sourceSlug)
      if (!src) { fail('reading ' + l.key, 'sourceSlug ' + l.sourceSlug + ' is not in the registry'); continue }
      // A page that is briefly unreachable is not a lesson that cites something false. Three attempts
      // on transport errors and on 429/5xx, and then it fails loudly: the quote check itself is never
      // retried, because a quote that is not on the page stays not on the page.
      const fetchPage = async () => {
        let page = ''
        let lastErr = ''
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            // Some docs sites serve a nav-only shell unless the request looks like a browser asking for
          // HTML in English: firebase.google.com answered with the page body 1 time in 3 until these
          // were added, which made a true quote fail. The comparison is untouched; only the request is.
          const res = await fetch(src.url, {
            headers: {
              'user-agent': 'masar-verify/1.0 (+lesson check)',
              accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
              'accept-language': 'en-US,en;q=0.9',
              'cache-control': 'no-cache',
            },
          })
            if (res.status === 200) { page = plain(await res.text()); lastErr = ''; break }
            lastErr = 'source returned ' + res.status + ': ' + src.url
            if (res.status !== 429 && res.status < 500) break
          } catch (e) {
            lastErr = 'could not fetch ' + src.url + ': ' + String(e.message).slice(0, 120)
          }
          if (attempt < 3) await new Promise(r => setTimeout(r, 800 * attempt))
        }
        return { page, lastErr }
      }
      // Every quoted phrase has to be on the page as it is served right now. A quote that is not
      // there means the lesson is citing something the source does not say, or the source changed
      // under it; either way the lesson is not evidence and it fails rather than passing quietly.
      //
      // A CDN can answer 200 with a different body for one request (a rate-limit or interstitial
      // page), which looks exactly like a missing quote. So the whole fetch-and-compare runs at most
      // twice, and a lesson that only passes the second time says so on its own line instead of
      // passing quietly: an unstable page is something to look at, not something to hide.
      const countQuotes = (page) => {
        const missing = []
        for (const sec of l.sections) for (const q of sec.quotes) {
          const want = String(q).replace(/\s+/g, ' ').replace(/\s+([.,;:!?)\]])/g, '$1').trim()
          if (!page.includes(want)) missing.push(String(q).slice(0, 70))
        }
        return missing
      }
      const totalQuotes = l.sections.reduce((n, s) => n + s.quotes.length, 0)
      let page = ''
      let missing = []
      let lastErr = ''
      let passedOn = 1
      for (let round = 1; round <= 2; round++) {
        const got = await fetchPage()
        if (!got.page) { page = ''; missing = []; lastErr = got.lastErr; passedOn = 0; break }
        page = got.page
        missing = countQuotes(page)
        if (!missing.length) { passedOn = round; break }
        if (round === 1) await new Promise(r => setTimeout(r, 1500))
      }
      if (!page) { fail('reading ' + l.key, lastErr); continue }
      if (missing.length) fail('reading ' + l.key, missing.length + ' quote(s) not on ' + src.url + ': ' + missing.slice(0, 2).join(' | '))
      else if (passedOn > 1) console.log('ok reading', l.key, '(' + totalQuotes + ' quotes on the page, but only on the second fetch: the first response did not contain them, so this page is unstable)')
      else console.log('ok reading', l.key, '(' + totalQuotes + ' quotes on the page)')
    }
  }
}

for (const l of engineLessons) console.log('engine', l.key, '(' + l.lang + ') -> needs a live server: run scripts/verify-engines.mjs in the repo')
// --write persists the captured output, in a part file and in a plain lessons array alike, so a
// recorded expected is never held only in memory.
if (write) {
  // Keep the file's own shape and every key it carried: a part file stays an object with its
  // sources, questions and held array intact, and a bare lessons array stays an array. Writing a
  // normalised part back would silently drop the keys a part file exists to carry.
  const payload = Array.isArray(raw) ? raw : { ...raw, lessons: part.lessons }
  fs.writeFileSync(file, JSON.stringify(payload, null, 1) + '\n')
  console.log('written back:', file)
}
console.log('\n' + sources.length + ' sources, ' + itemByKey.size + ' topics, ' + lessons.length + ' lessons, ' + questions.length + ' questions, ' + bad + ' problems')
process.exit(bad ? 1 : 0)
