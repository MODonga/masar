import { chromium } from '@playwright/test'
import fs from 'node:fs'
const bank = JSON.parse(fs.readFileSync('content/questions.json','utf8'))
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 1280, height: 1100 } })
await p.goto('http://localhost:3100/register')
await p.fill('input[name=name]', 'م'); await p.fill('input[name=email]', 's8-' + Date.now() + '@masar.local'); await p.fill('input[name=password]', 'a-long-password-1'); await p.click('button.btn'); await p.waitForURL('http://localhost:3100/')
await p.goto('http://localhost:3100/tracks/backend'); await p.getByRole('button', { name: 'ابدأ المجال ده' }).click(); await p.waitForURL(/tracks\/backend$/)
await p.goto('http://localhost:3100/tracks/backend/1/test')
await p.screenshot({ path: 'shots/23-test-page.png' })
const items = p.locator('ol.quiz > li'); const n = await items.count()
for (let i = 0; i < n; i++) {
  const prompt = (await items.nth(i).locator('p.q').innerText()).trim()
  const q = bank.find(x => x.prompt === prompt)
  await p.locator('input[name="a' + i + '"][value="' + q.correctIndex + '"]').check()
}
await p.getByRole('button', { name: 'سلّم الاختبار' }).click()
await p.waitForURL(/tracks\/backend\/1$/)
await p.waitForTimeout(400)
await p.screenshot({ path: 'shots/24-phase-passed.png', fullPage: false })
console.log('questions on page:', n, '| best line:', (await p.getByText(/أعلى نتيجة/).innerText()).slice(0,60))
await b.close()
