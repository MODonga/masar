// web phase 1 (HTML & CSS): the examples must not need JavaScript that phase 2 has not taught yet.
// Arrow functions and await are replaced with plain functions and loops; each example is then RUN
// here, and its recorded output is what the run printed.
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'

const SPEC = [
  { key: 'web/1/0/0', code: `const url = new URL('https://example.com/learn?tab=1')
console.log(url.protocol, url.hostname, url.pathname, url.searchParams.get('tab'))` },
  { key: 'web/1/0/2', code: `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<header></header><nav></nav><main><article></article></main><footer></footer><div></div>')
const body = dom.window.document.body
const tags: string[] = []
for (const el of body.children) tags.push(el.tagName.toLowerCase())
console.log(tags.join(','), dom.window.document.querySelector('main article') !== null)` },
  { key: 'web/1/0/3', code: `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<img src="s.jpg" alt="x" srcset="s.jpg 480w, l.jpg 1200w" sizes="(max-width: 600px) 480px, 1200px">')
const img = dom.window.document.querySelector('img')!
const widths: string[] = []
for (const part of img.getAttribute('srcset')!.split(',')) widths.push(part.trim().split(' ')[1])
console.log(widths.join(' '), img.getAttribute('sizes')!.split(',').length)` },
  { key: 'web/1/0/6', code: `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<style>.tag{color: rgb(0, 0, 255);padding: 4px}</style><span class="tag" id="t">A</span>')
const w = dom.window
const t = w.document.getElementById('t')!
function cs() { return w.getComputedStyle(t) }
console.log(cs().color, cs().padding)
t.style.color = 'rgb(255, 0, 0)'
console.log(cs().color)` },
  { key: 'web/1/0/9', code: `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<div id="a" style="color:hsl(210, 50%, 20%)"></div>')
const w = dom.window
const el = w.document.getElementById('a')!
function cs() { return w.getComputedStyle(el).color }
console.log(cs())
el.style.color = 'rgba(10, 20, 30, 0.5)'
console.log(cs())` },
  { key: 'web/1/0/11', code: `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<style>@font-face{font-family:"Inter";src:url(/inter.woff2) format("woff2");font-display:swap}</style><p style="font-family:Inter">A</p>')
const sheet = dom.window.document.styleSheets[0]
let face: any = null
for (const rule of sheet.cssRules) {
  const r: any = rule
  if (r.style && r.style.fontFamily) face = r
}
console.log(face.style.fontFamily, face.style.fontDisplay)
console.log(face.style.src)` },
  { key: 'web/1/0/12', code: `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<style>:root{--brand: rgb(10, 20, 30)}.btn{background-color: var(--brand)}</style><button class="btn">Go</button>')
const w = dom.window
const btn = w.document.querySelector('.btn')!
function bg() { return w.getComputedStyle(btn).backgroundColor }
console.log(bg())
btn.style.setProperty('--brand', 'rgb(1, 2, 3)')
console.log(bg())` },
  { key: 'web/1/0/13', code: `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<style>.m{margin-inline-start:12px}</style><div class="m" id="ltr">L</div><div class="m" id="rtl" dir="rtl">R</div>')
const w = dom.window
function cs(id: string) { return w.getComputedStyle(w.document.getElementById(id)!) }
console.log(cs('ltr').marginLeft, cs('ltr').marginRight)
console.log(cs('rtl').marginLeft, cs('rtl').marginRight)` },
  { key: 'web/1/0/14', code: `import { JSDOM } from 'jsdom'
const dom = new JSDOM('<style>.block{display:block}.inline{display:inline}.flex{display:flex}.grid{display:grid}.none{display:none}</style><div class="block"></div><span class="inline"></span><div class="flex"></div><div class="grid"></div><div class="none"></div>')
const w = dom.window
const modes: string[] = []
for (const el of w.document.querySelectorAll('div,span')) modes.push(w.getComputedStyle(el).display)
console.log(modes.join(' '))
let hidden = 0
for (const m of modes) if (m === 'none') hidden = hidden + 1
console.log(hidden)` },
]

const PART = 'content-src/parts/web-ui.json'
const part = JSON.parse(fs.readFileSync(PART, 'utf8'))
const baseLessons = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8'))
const baseQuestions = JSON.parse(fs.readFileSync('content/questions.json', 'utf8'))
const today = '2026-12-11'
for (const s of SPEC) {
  const file = `./.snip-${s.key.replace(/\//g, '_')}.ts`
  fs.writeFileSync(file, s.code + '\n')
  let out = ''
  try {
    out = execFileSync('npx', ['tsx', file], { encoding: 'utf8', timeout: 120000 })
  } catch (e) {
    console.error('RUN FAILED', s.key, String(e.stdout || '').slice(0, 300), String(e.stderr || '').slice(0, 300))
    process.exit(1)
  }
  const l = (part.lessons || []).find((x) => x.key === s.key)
  if (!l) { console.error('missing', s.key); process.exit(1) }
  l.code = s.code
  l.expected = out
  l.lang = 'ts'
  l.executedWith = 'node 22 + tsx, jsdom (CI lessons (ts) job)'
  l.executedAt = today
  l.checkedAt = today
  const q = (part.questions || []).find((x) => x.lessonKey === s.key && x.kind === 'output')
  if (q) {
    const wrong = q.options.filter((o) => o !== out)
    q.options = [out, ...wrong].slice(0, 4)
    q.correctIndex = 0
    q.prompt = 'المثال ده بيطبع إيه بالظبط؟'
  }
  const bl = baseLessons.find((x) => x.key === s.key)
  if (bl) { bl.code = s.code; bl.expected = out; bl.lang = 'ts' }
  const bq = baseQuestions.find((x) => x.lessonKey === s.key && x.kind === 'output')
  if (bq && q) { bq.options = q.options; bq.correctIndex = 0; bq.prompt = q.prompt }
  console.log(s.key, '=>', JSON.stringify(out))
}
fs.writeFileSync(PART, JSON.stringify(part, null, 1))
fs.writeFileSync('content/lessons.json', JSON.stringify(baseLessons, null, 1) + '\n')
fs.writeFileSync('content/questions.json', JSON.stringify(baseQuestions, null, 1) + '\n')
