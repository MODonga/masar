import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'

const bank: { prompt: string; correctIndex: number }[] = JSON.parse(fs.readFileSync('content/questions.json', 'utf8'))
const lessons = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8')) as any[]
const password = 'a-long-password-1'

// Every test makes its own account, so test order never matters.
async function newUser(page: Page) {
  const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@masar.local`
  await page.goto('/register')
  await page.waitForLoadState('networkidle')
  await page.fill('input[name=name]', 'محمد')
  await page.fill('input[name=email]', email)
  await page.fill('input[name=password]', password)
  await hydrated(page, 'form:has(input[name=email])')
  await page.click('button.m-btn--primary')
  await page.waitForURL('**/', { timeout: 30000 })
  return email
}

// React attaches its props/fiber keys to a DOM node only once it has hydrated it. Waiting for that
// key is a real readiness check for a clickable server-action form, unlike a sleep or networkidle.
async function hydrated(page: Page, selector = 'form') {
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel)
    return !!el && Object.keys(el).some(k => k.startsWith('__reactProps$') || k.startsWith('__reactFiber$'))
  }, selector)
  // Two animation frames: the node is attached and the browser has painted it, so the next click
  // lands on the element React is listening to rather than one it is about to replace.
  await page.evaluate(() => new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
}

async function startTrack(page: Page, slug: string) {
  await page.goto(`/tracks/${slug}`)
  const btn = page.getByRole('button', { name: 'ابدأ المجال ده' })
  if (await btn.count()) {
    await hydrated(page, 'form:has(input[name=slug])')
    await btn.click()
    // The enroll form only renders while the learner is not enrolled, so its disappearance is the
    // server having committed the enrollment.
    await expect(btn).toHaveCount(0)
  }
}

// Answers the drawn test. `wrong` answers that many questions with a deliberately different option.
async function takeTest(page: Page, slug: string, order: number, wrong = 0) {
  await page.goto(`/tracks/${slug}/${order}/test`)
  await hydrated(page, 'ol.quiz')
  const items = page.locator('ol.quiz > li')
  const n = await items.count()
  expect(n).toBe(20)
  let missed = 0
  for (let i = 0; i < n; i++) {
    const prompt = (await items.nth(i).locator('p.q').innerText()).trim()
    const q = bank.find(x => x.prompt === prompt)
    if (!q) throw new Error('question not found in bank: ' + prompt)
    const pick = missed < wrong ? (q.correctIndex + 1) % 4 : q.correctIndex
    if (missed < wrong) missed++
    await page.locator(`input[name="a${i}"][value="${pick}"]`).check()
  }
  await page.getByRole('button', { name: 'سلّم الاختبار' }).click()
  // The proof is the result the phase page renders after grading, not the URL: submitTest returns a
  // result and the form navigates client-side, and on a slow CI runner that navigation can land well
  // after 30s. A stored attempt is the only way "أعلى نتيجة: N%" can appear, so this cannot pass
  // without the submission having worked.
  await expect(page.getByText(/أعلى نتيجة:\s*\d+%/)).toBeVisible({ timeout: 60000 })
  expect(page.url()).toMatch(new RegExp(`/tracks/${slug}/${order}$`))
}

test('a visitor sees the public page, and the app itself stays behind the login', async ({ page }) => {
  // The front door answers without a session: nobody is asked for an account before seeing what the
  // platform offers. Everything else still redirects a visitor to the login form.
  await page.goto('/')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('مسار')
  await expect(page.getByRole('link', { name: 'اعمل حساب و ابدأ' })).toBeVisible()
  await expect(page.getByText('درس من جوه المنصة')).toBeVisible()
  for (const path of ['/tracks', '/tracks/backend', '/tracks/backend/1', '/resources']) {
    await page.goto(path)
    await expect(page, `${path} must ask a visitor to sign in`).toHaveURL(/login/)
  }
})

test('learner flow: register, enroll, tick topics, save repo, pass phase 1, phase 2 unlocks', async ({ page }) => {
  await newUser(page)
  await expect(page.getByRole('heading', { name: /أهلاً يا/ })).toBeVisible()
  await page.screenshot({ path: 'shots/01-home-empty.png', fullPage: true })
  await page.goto('/tracks')
  await page.screenshot({ path: 'shots/02-tracks.png', fullPage: true })
  await startTrack(page, 'backend')
  await expect(page.getByRole('heading', { name: /المحطة 1 من \d+/ })).toBeVisible()
  await page.screenshot({ path: 'shots/03-route-start.png', fullPage: true })
  await expect(page.getByText('2. PHP Professional Development (مقفولة)')).toBeVisible()
  await page.goto('/tracks/backend/2')
  await expect(page.getByText('المحطة دي مقفولة')).toBeVisible()
  await expect(page.locator('details.lesson')).toHaveCount(0)
  await page.goto('/tracks/backend/1')
  await hydrated(page, '.topics form')
  await page.locator('.topics button').first().click()
  await expect(page.locator('.topics li.done')).toHaveCount(1)
  // Reload between ticks: the tick that was just written must survive a fresh render, and the next
  // click must not race the refresh the previous tick triggers.
  await page.goto('/tracks/backend/1')
  await expect(page.locator('.topics li.done')).toHaveCount(1)
  await hydrated(page, '.topics form')
  await page.locator('.topics button').nth(1).click()
  await expect(page.locator('.topics li.done')).toHaveCount(2)
  await page.goto('/tracks/backend/1')
  await page.fill('input[name=repoUrl]', 'https://github.com/example/phase1')
  await hydrated(page, 'form:has(input[name=repoUrl])')
  await page.getByRole('button', { name: 'احفظ اللينك' }).click()
  await expect(page.getByText('اللينك اتحفظ')).toBeVisible()
  await takeTest(page, 'backend', 1)
  await expect(page.getByText(/أعلى نتيجة:.*100%/)).toBeVisible()
  await expect(page.getByText('(اجتزت المحطة)')).toBeVisible()
  await page.screenshot({ path: 'shots/04-phase1-passed.png', fullPage: true })
  await page.goto('/tracks/backend')
  await expect(page.getByRole('heading', { name: /المحطة 2 من \d+/ })).toBeVisible()
  await page.screenshot({ path: 'shots/05-route-after-pass.png', fullPage: true })
  await page.goto('/tracks/backend/2')
  await expect(page.getByText('المحطة دي مقفولة')).toHaveCount(0)
  await expect(page.getByText('المصدر الرسمي:').first()).toBeVisible()
  await page.screenshot({ path: 'shots/06-phase2.png', fullPage: true })
})

test('90% is the pass mark: 18 of 20 passes, 17 of 20 does not', async ({ page }) => {
  await newUser(page)
  await startTrack(page, 'backend')
  await takeTest(page, 'backend', 1, 2) // 18/20 = 90%
  await expect(page.getByText(/أعلى نتيجة:.*90%/)).toBeVisible()
  await expect(page.getByText('(اجتزت المحطة)')).toBeVisible()
  await page.goto('/tracks/backend')
  await expect(page.getByRole('heading', { name: /المحطة 2 من \d+/ })).toBeVisible()
})

test('below 90% keeps the phase locked and the best score is kept', async ({ page }) => {
  await newUser(page)
  await startTrack(page, 'backend')
  await takeTest(page, 'backend', 1, 3) // 17/20 = 85%
  await expect(page.getByText(/أعلى نتيجة:.*85%/)).toBeVisible()
  await expect(page.getByText('(اجتزت المحطة)')).toHaveCount(0)
  await page.goto('/tracks/backend/2')
  await expect(page.getByText('المحطة دي مقفولة')).toBeVisible()
  // a second, better attempt replaces the best score
  await takeTest(page, 'backend', 1, 0)
  await expect(page.getByText(/أعلى نتيجة:.*100%/)).toBeVisible()
  await page.goto('/tracks/backend')
  await expect(page.getByRole('heading', { name: /المحطة 2 من \d+/ })).toBeVisible()
})

test('the learner never types a score', async ({ page }) => {
  await newUser(page)
  await startTrack(page, 'backend')
  await page.goto('/tracks/backend/1/test')
  expect(await page.locator('input[name*="score" i]').count()).toBe(0)
  expect(await page.locator('input[type="number"]').count()).toBe(0)
  expect(await page.locator('input[name*="correct" i]').count()).toBe(0)
})

test('every track in the list is a real track with phases, and none is outline-only any more', async ({ page }) => {
  await newUser(page)
  await page.goto('/tracks')
  await expect(page.getByText('عناوين بس، مفيش مواضيع لسه')).toHaveCount(0)
  const withTopics = page.getByText('فيه مواضيع و مشاريع')
  expect(await withTopics.count()).toBeGreaterThanOrEqual(11)
  await page.screenshot({ path: 'shots/11-tracks-labels.png', fullPage: true })
  await page.goto('/tracks/devops/1')
  await expect(page.getByText(/المرحلة دي من غير بنود مواضيع/)).toHaveCount(0)
  expect(await page.locator('.topics li').count()).toBeGreaterThan(0)
  await expect(page.getByText('(عنوان بس)')).toHaveCount(0)
  await page.screenshot({ path: 'shots/13-devops-phase.png', fullPage: true })
})

test('phase 1 shows a lesson for every recorded lesson, with its real code and output', async ({ page }) => {
  const expected = lessons.filter((l: any) => l.trackSlug === 'backend' && l.phaseOrder === 1 && l.status !== 'draft').length
  await newUser(page)
  await startTrack(page, 'backend')
  await page.goto('/tracks/backend/1')
  const cards = page.locator('details.lesson')
  await expect(cards).toHaveCount(expected)
  const first = cards.first()
  // The first card is open on load, so only click when it is closed; the assertions below still need
  // the body rendered, which is what proves the code and output are really there.
  if (!(await first.evaluate((d: HTMLDetailsElement) => d.open))) await first.locator('summary').click()
  await expect(first.locator('summary')).toContainText('Programming Fundamentals')
  await expect(first.locator('summary .chev')).toBeVisible()
  await expect(first.locator('pre.code')).toContainText('declare(strict_types=1)')
  await expect(first.locator('pre.out')).toContainText('total = 5')
  await expect(first.getByText('تعرف إنك فهمت لما')).toBeVisible()
  await page.screenshot({ path: 'shots/15-lesson-open.png', fullPage: true })
})

test('wrong password is rejected', async ({ page }) => {
  const email = await newUser(page)
  await page.goto('/logout')
  await page.goto('/login')
  await page.waitForLoadState('networkidle')
  await page.fill('input[name=email]', email)
  await page.fill('input[name=password]', 'nope-nope-nope')
  await page.click('button.m-btn--primary')
  await expect(page.locator('p.err')).toContainText('غلط')
})

test('too many failed sign-ins lock the account, even with the right password', async ({ page }) => {
  const email = await newUser(page)
  await page.goto('/logout')
  for (let i = 0; i < 5; i++) {
    await page.goto('/login')
    await page.waitForLoadState('networkidle')
    await page.fill('input[name=email]', email)
    await page.fill('input[name=password]', 'wrong-password-xx')
    await page.click('button.m-btn--primary')
    await expect(page.locator('p.err')).toContainText('غلط')
  }
  await page.goto('/login')
  await page.waitForLoadState('networkidle')
  await page.fill('input[name=email]', email)
  await page.fill('input[name=password]', password)
  await page.click('button.m-btn--primary')
  await expect(page.locator('p.err')).toContainText('محاولات دخول كتير')
  await page.screenshot({ path: 'shots/16-login-throttled.png', fullPage: true })
})

test('security headers are set on every page, with a nonce and no unsafe-inline', async ({ page }) => {
  for (const path of ['/login', '/does-not-exist']) {
    const res = await page.goto(path)
    const h = res!.headers()
    expect(h['x-frame-options']).toBe('DENY')
    expect(h['x-content-type-options']).toBe('nosniff')
    expect(h['referrer-policy']).toBe('no-referrer')
    expect(h['permissions-policy']).toContain('camera=()')
    expect(h['strict-transport-security']).toContain('max-age=31536000')
    expect(h['x-powered-by']).toBeUndefined()
    const csp = h['content-security-policy']
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("default-src 'self'")
    expect(csp).toContain("object-src 'none'")
    expect(csp).toMatch(/'nonce-[^']+'/)
    expect(csp).not.toContain('unsafe-inline')
    expect(csp).not.toContain('unsafe-eval')
  }
})

test('the page still works under the strict policy: no CSP violation is reported', async ({ page }) => {
  const violations: string[] = []
  page.on('console', m => { if (/Content Security Policy/i.test(m.text())) violations.push(m.text()) })
  await newUser(page)
  await page.goto('/tracks')
  await page.waitForLoadState('networkidle')
  expect(violations).toEqual([])
  const styled = await page.evaluate(() => getComputedStyle(document.querySelector('header.top')!).borderBottomWidth)
  expect(styled).not.toBe('0px')
})

test('logout kills the session on the server, not just in the browser', async ({ page }) => {
  await newUser(page)
  const cookies = await page.context().cookies()
  const session = cookies.find(c => c.name === 'masar_session')
  expect(session, 'a session cookie is set').toBeTruthy()
  expect(session!.httpOnly).toBe(true)
  expect(session!.secure).toBe(true)
  expect(session!.sameSite).toBe('Lax')
  await page.getByRole('button', { name: /خروج/ }).click()
  await page.waitForURL('**/login')
  // put the old cookie back and try to use it: the row behind it is gone
  await page.context().addCookies([session!])
  await page.goto('/')
  await page.waitForURL('**/login')
})

test('registering an existing address does not confirm that the account exists', async ({ page }) => {
  const email = await newUser(page)
  await page.getByRole('button', { name: /خروج/ }).click()
  await page.waitForURL('**/login')
  await page.goto('/register')
  await page.fill('input[name=name]', 'تاني')
  await page.fill('input[name=email]', email)
  await page.fill('input[name=password]', password)
  await page.click('button.m-btn--primary')
  const msg = await page.locator('.err').innerText()
  expect(msg).not.toContain('مسجل')
  expect(msg).toContain('مش عرفنا نعمل الحساب')
})

test('every route renders content, and an unknown route shows the not-found page', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await newUser(page)
  for (const path of ['/', '/tracks', '/tracks/backend', '/tracks/backend/1', '/tracks/backend/1/test', '/resources', '/login', '/register']) {
    await page.goto(path)
    const text = (await page.locator('body').innerText()).trim()
    expect(text.length, `blank screen at ${path}`).toBeGreaterThan(40)
  }
  await page.goto('/no-such-page')
  await expect(page.locator('h1')).toContainText('الصفحة مش موجودة')
  expect(errors).toEqual([])
})

test('layout holds at 320, 390, 768 and 1280 without horizontal overflow', async ({ page }) => {
  await newUser(page)
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    for (const path of ['/', '/tracks', '/tracks/backend', '/tracks/backend/1']) {
      await page.goto(path)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${path} overflows at ${width}`).toBeLessThanOrEqual(1)
    }
  }
})
