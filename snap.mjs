import { chromium } from '@playwright/test'
import fs from 'node:fs'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
await p.goto('http://localhost:3100/register')
await p.fill('input[name=name]', 'م'); await p.fill('input[name=email]', `snap-${Date.now()}@masar.local`); await p.fill('input[name=password]', 'a-long-password-1'); await p.click('button.btn'); await p.waitForURL('http://localhost:3100/')
await p.goto('http://localhost:3100/tracks/backend'); await p.getByRole('button', { name: 'ابدأ المجال ده' }).click(); await p.waitForURL(/tracks\/backend$/)
for (const [n, u] of [['route', '/tracks/backend'], ['phase', '/tracks/backend/1'], ['tracks', '/tracks'], ['resources', '/resources']]) {
  await p.goto('http://localhost:3100' + u)
  const html = await p.evaluate(() => { const css = [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).join('\n') } catch { return '' } }).join('\n'); const c = document.documentElement.cloneNode(true); c.querySelectorAll('link[rel=stylesheet],script').forEach(e => e.remove()); const st = document.createElement('style'); st.textContent = css; c.querySelector('head').append(st); return '<!doctype html>' + c.outerHTML })
  fs.writeFileSync(`/tmp/pages/${n}.html`, html)
}
await b.close()
