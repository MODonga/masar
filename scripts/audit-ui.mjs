// Measurable UI quality audit. It judges only things that can be counted from the rendered page:
// labels, heading structure, overflow at four widths, focus visibility, contrast, image dimensions,
// title and description length, lang and landmarks. It says nothing about taste.
// usage: node scripts/audit-ui.mjs [--json]   (needs a server at AUDIT_BASE_URL, default :3100)
import { chromium } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const BASE = process.env.AUDIT_BASE_URL ?? 'http://localhost:3100'
const WIDTHS = [390, 768, 1280, 1440]
const PAGES = ['/', '/login', '/register', '/tracks', '/tracks/backend', '/tracks/backend/1', '/tracks/backend/1/test', '/resources']

// ---------- static: no raw colours in components (tokens live in app/globals.css only) ----------
const walk = (dir, out = []) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) { if (!p.includes('generated')) walk(p, out) } else out.push(p)
  }
  return out
}
const hexInComponents = []
for (const f of walk('app')) {
  if (!/\.(tsx|ts)$/.test(f)) continue
  const hits = readFileSync(f, 'utf8').match(/#[0-9a-fA-F]{3,8}\b/g) ?? []
  if (hits.length) hexInComponents.push({ file: f, count: hits.length, sample: [...new Set(hits)].slice(0, 4) })
}

// ---------- runtime ----------
const luminance = (rgb) => {
  const [r, g, b] = rgb.map(v => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => { const l1 = luminance(a), l2 = luminance(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) }

const browser = await chromium.launch({ args: ['--no-sandbox'], ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) })
const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()

// a real account, so the authenticated pages are audited as a learner sees them
const email = `audit-${Date.now()}@masar.local`
await page.goto('/register')
await page.waitForLoadState('networkidle')
await page.fill('input[name=name]', 'Audit')
await page.fill('input[name=email]', email)
await page.fill('input[name=password]', 'audit-password-1')
// the form is a server action; clicking before React hydrates hits a node React does not listen to
await page.waitForFunction(() => {
  const el = document.querySelector('form:has(input[name=email])')
  return !!el && Object.keys(el).some(k => k.startsWith('__reactProps$') || k.startsWith('__reactFiber$'))
})
await page.click('button.btn')
await page.waitForURL('**/', { timeout: 30000 })

const report = []
for (const url of PAGES) {
  const issues = []
  const res = await page.goto(url, { waitUntil: 'networkidle' })
  if (!res || res.status() >= 400) { report.push({ url, status: res?.status() ?? 0, issues: ['page did not render'] }); continue }

  const structure = await page.evaluate(() => {
    const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(e => ({ level: Number(e.tagName[1]), text: (e.textContent || '').trim().slice(0, 40) }))
    const controls = [...document.querySelectorAll('input,select,textarea')].filter(e => e.type !== 'hidden').map(e => {
      const label = e.id ? document.querySelector(`label[for="${CSS.escape(e.id)}"]`) : null
      return { tag: e.tagName.toLowerCase(), id: e.id, aria: e.getAttribute('aria-label'), labelled: !!(label || e.closest('label')) }
    })
    const imgs = [...document.querySelectorAll('img')].map(e => ({ src: e.currentSrc || e.src, w: e.getAttribute('width'), h: e.getAttribute('height'), loading: e.getAttribute('loading') }))
    // header, nav and main are the landmarks a page must have; a footer is optional and is reported
    // separately, because adding one would be a design change, not a quality fix.
    const landmarks = ['header', 'nav', 'main'].filter(t => !document.querySelector(t))
    const noFooter = !document.querySelector('footer')
    const lang = document.documentElement.getAttribute('lang') || ''
    const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') || ''
    return { headings, controls, imgs, landmarks, noFooter, lang, desc, title: document.title }
  })

  const h1 = structure.headings.filter(h => h.level === 1).length
  if (h1 !== 1) issues.push(`${h1} h1 elements`)
  let prev = 0
  for (const h of structure.headings) { if (prev && h.level > prev + 1) issues.push(`heading jumps h${prev} to h${h.level}`); prev = h.level }
  for (const c of structure.controls) if (!c.labelled && !c.aria) issues.push(`<${c.tag}> without a label${c.id ? ` (#${c.id})` : ' (no id)'}`)
  for (const l of structure.landmarks) issues.push(`no <${l}> landmark`)
  if (!structure.lang) issues.push('html has no lang')
  if (structure.title.length < 15 || structure.title.length > 60) issues.push(`title is ${structure.title.length} chars`)
  if (structure.desc.length < 50 || structure.desc.length > 160) issues.push(`description is ${structure.desc.length} chars`)
  for (const i of structure.imgs) { if (!i.w || !i.h) issues.push(`img without width/height: ${i.src.split('/').pop()}`) }

  // overflow at each width
  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: 900 })
    await page.waitForTimeout(120)
    const over = await page.evaluate((width) => {
      const doc = document.documentElement
      const excess = doc.scrollWidth - doc.clientWidth
      if (excess <= 0) return null
      const culprits = [...document.querySelectorAll('body *')]
        .filter(e => e.getBoundingClientRect().right > width + 1)
        .slice(0, 3)
        .map(e => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`)
      return { excess, culprits }
    }, w)
    if (over) issues.push(`horizontal overflow ${over.excess}px at ${w}${over.culprits.length ? ' (' + over.culprits.join(' > ') + ')' : ''}`)
  }
  await page.setViewportSize({ width: 1280, height: 900 })

  // focus visibility: every interactive element must change its computed outline or shadow when focused
  const interactive = await page.$$('a[href], button, input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])')
  let blind = 0
  for (const el of interactive.slice(0, 60)) {
    const sig = () => el.evaluate(e => { const s = getComputedStyle(e); return `${s.outlineStyle}|${s.outlineWidth}|${s.outlineColor}|${s.boxShadow}` })
    const before = await sig()
    await el.focus().catch(() => {})
    const after = await sig()
    if (before === after) blind++
    await el.evaluate(e => e.blur())
  }
  if (blind) issues.push(`${blind} of ${interactive.length} interactive elements show no focus change`)

  // contrast of text against its real background
  const lowContrast = await page.evaluate(() => {
    const parse = s => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number)
    const bgOf = el => {
      let e = el
      while (e) { const c = getComputedStyle(e).backgroundColor; const p = parse(c); if (p.length === 3 && !/rgba\(.*,\s*0\)/.test(c)) return p; e = e.parentElement }
      return [255, 255, 255]
    }
    const out = []
    for (const el of document.querySelectorAll('p, li, a, button, label, span, h1, h2, h3, td, th, small')) {
      const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1)
      if (!own) continue
      const s = getComputedStyle(el)
      if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.6) continue
      out.push({ text: el.textContent.trim().slice(0, 30), fg: parse(s.color), bg: bgOf(el), size: parseFloat(s.fontSize), bold: Number(s.fontWeight) >= 700 })
    }
    return out
  })
  for (const t of lowContrast) {
    if (t.fg.length !== 3) continue
    const r = ratio(t.fg, t.bg)
    const large = t.size >= 24 || (t.bold && t.size >= 18.66)
    const need = large ? 3 : 4.5
    if (r < need) issues.push(`contrast ${r.toFixed(2)} (needs ${need}): "${t.text}"`)
  }

  report.push({ url, status: res.status(), issues })
}

await browser.close()

// ---------- output ----------
const total = report.reduce((a, r) => a + r.issues.length, 0)
const worst = report.filter(r => r.issues.length).sort((a, b) => b.issues.length - a.issues.length)
console.log(`raw hex colours in components: ${hexInComponents.length} files`)
for (const h of hexInComponents) console.log(`  ${h.file}: ${h.count} (${h.sample.join(', ')})`)
console.log('')
for (const r of report) console.log(`${r.issues.length === 0 ? 'ok  ' : 'FAIL'} ${r.url}  ${r.issues.length} issues`)
for (const r of worst) for (const i of r.issues) console.log(`  ${r.url}: ${i}`)
console.log(`\npages ${report.length}, issues ${total}, files with raw hex ${hexInComponents.length}`)
process.exit(total || hexInComponents.length ? 1 : 0)
