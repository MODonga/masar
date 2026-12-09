import { chromium } from 'playwright'
const base = 'http://127.0.0.1:3130'
const email = process.argv[2]
const b = await chromium.launch()
const page = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
await page.goto(base + '/login')
await page.fill('input[name=email]', email)
await page.fill('input[name=password]', 'a-long-password-1')
await page.click('button.btn')
await page.waitForTimeout(1500)
await page.goto(base + '/tracks/backend/14')
await page.waitForTimeout(900)
const li = page.locator('li', { hasText: 'مفيش مصدر رسمي' }).first()
const txt = await li.innerText()
console.log('LIST ITEM:\n' + txt)
await li.scrollIntoViewIfNeeded()
await li.screenshot({ path: '/downloads/no-source-note.png' })
console.log('shot ok')
await b.close()
