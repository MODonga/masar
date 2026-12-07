import { chromium } from '@playwright/test'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await b.newContext()).newPage()
page.on('response', async r => { if (r.request().method() === 'POST') { const h = r.headers(); console.log('POST', r.status(), r.url(), '| x-action-redirect:', h['x-action-redirect'], '| location:', h['location']) } })
const email = `diag2-${Date.now()}@masar.local`
await page.goto('http://localhost:3200/register')
await page.fill('input[name=name]', 'د'); await page.fill('input[name=email]', email); await page.fill('input[name=password]', 'a-long-password-1')
await page.click('button.btn'); await page.waitForURL('**/', { timeout: 30000 })
await page.goto('http://localhost:3200/tracks/backend')
const s = page.getByRole('button', { name: 'ابدأ المجال ده' }); if (await s.count()) await s.click()
await page.waitForURL('**/tracks/backend')
await page.goto('http://localhost:3200/tracks/backend/1/test')
const items = page.locator('ol.quiz > li'); const n = await items.count()
for (let i = 0; i < n; i++) await page.locator(`input[name="a${i}"][value="0"]`).check()
await page.getByRole('button', { name: 'سلّم الاختبار' }).click()
for (let i = 0; i < 6; i++) { await page.waitForTimeout(1500); console.log('t', i, page.url()) }
await b.close()
