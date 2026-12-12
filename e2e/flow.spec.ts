import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'

const bank: { prompt: string; correctIndex: number }[] = JSON.parse(fs.readFileSync('content/questions.json', 'utf8'))
const lessons = JSON.parse(fs.readFileSync('content/lessons.json', 'utf8')) as any[]
const password = 'a-long-password-1'

// The page wraps digits in bidi isolates so a number keeps its place in an Arabic line. The bank
// stores the plain text, so the comparison strips the isolates and the direction marks.
const plain = (t: string) => t.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim()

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
  await hydrated(page, 'ol.m-quiz__list')
  const items = page.locator('ol.m-quiz__list > li')
  const n = await items.count()
  expect(n).toBe(20)
  let missed = 0
  for (let i = 0; i < n; i++) {
    const prompt = plain(await items.nth(i).locator('p.m-q__prompt').innerText())
    const q = bank.find(x => plain(x.prompt) === prompt)
    if (!q) throw new Error('question not found in bank: ' + prompt)
    const pick = missed < wrong ? (q.correctIndex + 1) % 4 : q.correctIndex
    if (missed < wrong) missed++
    await page.locator(`input[name="a${i}"][value="${pick}"]`).check()
  }
  await page.getByRole('button', { name: 'سلّم الاختبار' }).click()
  // The proof is the result the phase page renders after grading, not the URL: submitTest returns a
  // result and the form navigates client-side, and on a slow CI runner that navigation can land well
  // after 30s. A stored attempt is the only way "أحسن محاولة N%" can appear, so this cannot pass
  // without the submission having worked.
  await expect(page.getByText(/أحسن محاولة/).first()).toContainText(/\d+%/, { timeout: 60000 })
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
  await expect(page.getByRole('heading', { name: /أهلاً بيك/ })).toBeVisible()
  await page.screenshot({ path: 'shots/01-home-empty.png', fullPage: true })
  await page.goto('/tracks')
  await page.screenshot({ path: 'shots/02-tracks.png', fullPage: true })
  await startTrack(page, 'backend')
  // The track map answers for the enrollment: the train is parked on the first station and the one
  // after it is locked.
  await expect(page.getByText(/القطار في المحطة 1/).first()).toBeVisible()
  await page.screenshot({ path: 'shots/03-route-start.png', fullPage: true })
  // The rail draws every phase as a station: the one the learner is on is the current step and the
  // next one is locked, because a station only opens when the one before it is passed.
  const stops = page.locator('ol.m-rail > li.m-st')
  await expect(stops.first()).toHaveAttribute('aria-current', 'step')
  await expect(stops.nth(1)).toHaveClass(/m-st--locked/)
  await page.goto('/tracks/backend/2')
  await expect(page.getByText(/المحطة دي مقفولة/).first()).toBeVisible()
  // A locked phase is readable but not writable: every tick is disabled and the exam route refuses.
  // The lock sits on the action, not on the text, so the proof is the disabled control and the
  // refusal, not the absence of the lesson.
  await expect(page.locator('button.m-tickbtn').first()).toBeDisabled()
  await page.goto('/tracks/backend/2/test')
  await expect(page.getByText(/المحطة دي لسه مقفولة/).first()).toBeVisible()
  await page.goto('/tracks/backend/1')
  await hydrated(page, '.m-topic__lead')
  await page.locator('button.m-tickbtn').first().click()
  await expect(page.locator('li.m-topic--done')).toHaveCount(1)
  // Reload between ticks: the tick that was just written must survive a fresh render, and the next
  // click must not race the refresh the previous tick triggers.
  await page.goto('/tracks/backend/1')
  await expect(page.locator('li.m-topic--done')).toHaveCount(1)
  await hydrated(page, '.m-topic__lead')
  await page.locator('button.m-tickbtn').nth(1).click()
  await expect(page.locator('li.m-topic--done')).toHaveCount(2)
  await page.goto('/tracks/backend/1')
  await page.fill('input[name=repoUrl]', 'https://github.com/example/phase1')
  await hydrated(page, 'form:has(input[name=repoUrl])')
  await page.getByRole('button', { name: 'احفظ اللينك' }).click()
  await expect(page.getByText('اللينك اتحفظ')).toBeVisible()
  await takeTest(page, 'backend', 1)
  await expect(page.getByText(/أحسن محاولة/).first()).toContainText('100%')
  await expect(page.getByText('اجتزتها').first()).toBeVisible()
  await page.screenshot({ path: 'shots/04-phase1-passed.png', fullPage: true })
  await page.goto('/tracks/backend')
  await expect(page.getByText(/القطار في المحطة 2/).first()).toBeVisible()
  await page.screenshot({ path: 'shots/05-route-after-pass.png', fullPage: true })
  await page.goto('/tracks/backend/2')
  await expect(page.getByText(/المحطة دي مقفولة/)).toHaveCount(0)
  await expect(page.getByText('المصدر الرسمي:').first()).toBeVisible()
  await page.screenshot({ path: 'shots/06-phase2.png', fullPage: true })
})

test('the profile reads as one column: the card stops at a measure and each row is a unit', async ({ page }) => {
  // The card used to stretch to 1070px on a wide screen with the chevron at the opposite edge from
  // its title, and the fields sat in a narrow block at one end of it.
  await newUser(page)
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/profile')
  const card = page.locator('.p-card--open')
  expect((await card.boundingBox())!.width).toBeLessThanOrEqual(760)
  const head = page.locator('.p-card').nth(1).locator('.p-card__head')
  const chev = page.locator('.p-card').nth(1).locator('.p-card__chev')
  const hb = (await head.boundingBox())!, cb = (await chev.boundingBox())!
  // RTL: the row's start edge is its right edge, and the chevron has to sit next to the title there
  expect(hb.x + hb.width - (cb.x + cb.width)).toBeLessThan(240)
  const field = page.locator('.p-card--open input[name=name]')
  expect((await field.boundingBox())!.width).toBeGreaterThan(400)
})

test('the theme switch still flips the page, and the circle animation adds no overflow', async ({ page }) => {
  // The toggle draws a clip-path circle from its own centre. Whatever the animation does, the theme
  // is still the same attribute on <html> and the page must not gain a scrollbar while it runs.
  await newUser(page)
  await page.goto('/tracks')
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme)
  expect(await theme()).toBe('light')
  await page.locator('header.m-top form button.m-icon-btn').click()
  await expect.poll(theme, { timeout: 10000 }).toBe('dark')
  await page.waitForTimeout(700)
  const after = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
  expect(after.sw).toBeLessThanOrEqual(after.cw)
  await page.locator('header.m-top form button.m-icon-btn').click()
  await expect.poll(theme, { timeout: 10000 }).toBe('light')
})

test('the account has one entry point: the avatar, never a nav item beside it', async ({ page }) => {
  // The header used to carry both «حسابي» and the avatar, two links to the same page. The avatar is
  // the account entry; the destinations are the three real pages. This locks that on both widths.
  await newUser(page)
  await page.goto('/tracks')
  await expect(page.locator('header.m-top a[href="/profile"]')).toHaveCount(1)
  await expect(page.locator('header.m-top nav a[href="/profile"]')).toHaveCount(0)
  await expect(page.locator('header.m-top nav a')).toHaveCount(3)
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/tracks')
  await expect(page.locator('header.m-top a[href="/profile"]')).toHaveCount(1)
  await expect(page.locator('nav.m-bottomnav a[href="/profile"]')).toHaveCount(0)
  await expect(page.locator('nav.m-bottomnav a')).toHaveCount(3)
})

test('the journey map starts the journey: the start button enrolls and parks the train on station 1', async ({ page }) => {
  // The button used to be an anchor to #start: it scrolled to the enroll form and changed nothing,
  // so the label promised a start the page never performed. Now the button is the enroll form.
  await newUser(page)
  await page.goto('/tracks/backend')
  const hero = page.locator('article.m-hero')
  const rail = page.locator('ol.m-rwy > li')
  const stations = page.locator('ol.m-rail > li.m-st')
  await expect(hero.getByRole('link', { name: /كمّل من المحطة/ })).toHaveCount(0)
  await expect(rail.first()).toHaveClass(/m-rwy__stop--ahead/)
  await expect(stations.first()).toHaveClass(/m-st--open/)
  await hydrated(page, 'article.m-hero form')
  await hero.getByRole('button', { name: 'ابدأ الرحلة' }).click()
  // The proof is the state after the server action: the button becomes "continue from station 1",
  // the train sits on station 1, and the stations list marks exactly one station as current.
  await expect(hero.getByRole('link', { name: /كمّل من المحطة 1/ })).toBeVisible({ timeout: 30000 })
  await expect(rail.first()).toHaveClass(/m-rwy__stop--current/)
  await expect(stations.first()).toHaveClass(/m-st--current/)
  await expect(page.locator('li.m-st--current')).toHaveCount(1)
  await expect(page.locator('li.m-st--current')).toContainText('Programming & Computer Science Fundamentals')
})

test('90% is the pass mark: 18 of 20 passes, 17 of 20 does not', async ({ page }) => {
  await newUser(page)
  await startTrack(page, 'backend')
  await takeTest(page, 'backend', 1, 2) // 18/20 = 90%
  await expect(page.getByText(/أحسن محاولة/).first()).toContainText('90%')
  await expect(page.getByText('اجتزتها').first()).toBeVisible()
  await page.goto('/tracks/backend')
  await expect(page.getByText(/القطار في المحطة 2/).first()).toBeVisible()
})

test('below 90% keeps the phase locked and the best score is kept', async ({ page }) => {
  await newUser(page)
  await startTrack(page, 'backend')
  await takeTest(page, 'backend', 1, 3) // 17/20 = 85%
  await expect(page.getByText(/أحسن محاولة/).first()).toContainText('85%')
  await expect(page.getByText('اجتزتها')).toHaveCount(0)
  await page.goto('/tracks/backend/2')
  await expect(page.getByText(/المحطة دي مقفولة/).first()).toBeVisible()
  // a second, better attempt replaces the best score
  await takeTest(page, 'backend', 1, 0)
  await expect(page.getByText(/أحسن محاولة/).first()).toContainText('100%')
  await page.goto('/tracks/backend')
  await expect(page.getByText(/القطار في المحطة 2/).first()).toBeVisible()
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
  // "عناوين بس" appears in the closing note too, so the assertion is on the row label itself.
  await expect(page.locator('.m-lnote')).toHaveCount(0)
  // Every track is a real track now: each one is a row that opens its own map of stations.
  expect(await page.locator('a.m-lrow').count()).toBeGreaterThanOrEqual(11)
  await page.screenshot({ path: 'shots/11-tracks-labels.png', fullPage: true })
  await page.goto('/tracks/devops/1')
  await expect(page.getByText(/المحطة دي من غير بنود مواضيع/)).toHaveCount(0)
  expect(await page.locator('li.m-topic').count()).toBeGreaterThan(0)
  await expect(page.locator('.m-lnote')).toHaveCount(0)
  await page.screenshot({ path: 'shots/13-devops-phase.png', fullPage: true })
})

test('phase 1 shows a lesson for every recorded lesson, with its real code and output', async ({ page }) => {
  const expected = lessons.filter((l: any) => l.trackSlug === 'backend' && l.phaseOrder === 1 && l.status !== 'draft').length
  await newUser(page)
  await startTrack(page, 'backend')
  await page.goto('/tracks/backend/1')
  const cards = page.locator('details.m-fold')
  await expect(cards).toHaveCount(expected)
  const first = cards.first()
  // The first card is open on load, so only click when it is closed; the assertions below still need
  // the body rendered, which is what proves the code and output are really there.
  if (!(await first.evaluate((d: HTMLDetailsElement) => d.open))) await first.locator('summary').click()
  await expect(first.locator('summary')).toContainText('Programming Fundamentals')
  await expect(first.locator('summary .m-fold__chev')).toBeVisible()
  await expect(first.locator('pre.m-code')).toContainText('declare(strict_types=1)')
  await expect(first.locator('pre.m-out')).toContainText('total = 5')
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
  await expect(page.locator('p.m-err')).toContainText('غلط')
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
    await expect(page.locator('p.m-err')).toContainText('غلط')
  }
  await page.goto('/login')
  await page.waitForLoadState('networkidle')
  await page.fill('input[name=email]', email)
  await page.fill('input[name=password]', password)
  await page.click('button.m-btn--primary')
  await expect(page.locator('p.m-err')).toContainText('محاولات دخول كتير')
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
  // The design system's own stylesheet is the proof: ui.css is what makes the nav a flex row.
  const styled = await page.evaluate(() => getComputedStyle(document.querySelector('nav.m-nav')!).display)
  expect(styled).toBe('flex')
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
  // put the old cookie back and try to use it: the row behind it is gone, so the app itself sends
  // the visitor to the login form. (The root route answers without a session by design, so the proof
  // is a page behind the login.)
  await page.context().addCookies([session!])
  await page.goto('/tracks')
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
  const msg = await page.locator('.m-err').innerText()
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
