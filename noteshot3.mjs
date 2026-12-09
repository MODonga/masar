import { chromium } from 'playwright'
const base = 'http://127.0.0.1:3129'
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
const body = await page.locator('.topics-panel').innerText().catch(() => '(no panel)')
console.log('PANEL:\n' + body.slice(0, 700))
await page.locator('.topics-panel').screenshot({ path: '/downloads/no-source-note.png' }).catch(e => console.log('shot failed', e.message))
await b.close()
