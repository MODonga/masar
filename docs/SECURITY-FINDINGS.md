# Security findings (masar, audit of Dec 7, 2026)

Audit run against `docs/SECURITY-STANDARD.md` (89 items, phases 1-15). Every line below was
reproduced with the command or test named in it. Items not listed here either passed on the
first run or are N/A for this project; both are counted in `docs/SECURITY-REPORT.md`.

## Fixed in this pass

### [High] AUTH-04 — logout only deleted the cookie
- Where: `lib/session.ts`, `lib/auth.ts`
- Repro: sign in, copy the `masar_session` cookie, sign out, send the cookie again -> `/` rendered
  as that user. The token was a stateless JWT, so nothing on the server could end it.
- Impact: a stolen cookie stayed valid for 30 days after logout.
- Fix: a `Session` row per sign-in; the cookie carries its id; `currentUser()` refuses a session
  whose row is gone or expired; `clearSession()` deletes the row.
- Test: `e2e/flow.spec.ts::logout kills the session on the server, not just in the browser`,
  `tests/security.test.ts::a deleted row is not a session any more`

### [High] HDR-02 — CSP allowed `unsafe-inline` and had no nonce
- Where: `next.config.mjs` (old policy), new `middleware.ts`
- Repro: `curl -sI localhost:3100/login | grep -i content-security-policy` showed
  `script-src 'self' 'unsafe-inline'`.
- Impact: any injected inline script would run; the policy stopped nothing that mattered.
- Fix: per-request nonce in `middleware.ts`, `script-src 'self' 'nonce-...' 'strict-dynamic'`,
  `style-src 'self' 'nonce-...'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`.
  The nonce is forwarded to the renderer only on GET: rewriting the request headers of a
  server-action POST made Next answer the action as a document and the client never applied the
  redirect (found while running the e2e suite, reproduced, then fixed).
- Test: `e2e/flow.spec.ts::security headers are set on every page, with a nonce and no unsafe-inline`,
  `::the page still works under the strict policy: no CSP violation is reported` (asserts a real
  computed style, so a broken stylesheet fails the test)

### [Medium] HDR-05 — no Permissions-Policy
- Where: `next.config.mjs`
- Fix: `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
- Test: the headers e2e test asserts it on `/login` and on a 404.

### [Medium] HDR-06 — every response advertised the framework
- Where: `next.config.mjs`
- Repro: `curl -sI` showed `X-Powered-By: Next.js`.
- Fix: `poweredByHeader: false`; the e2e test asserts the header is absent.

### [High] UI-01 — a phase page rendered an empty main for a signed-in learner who had not joined the track
- Where: `app/tracks/[slug]/[order]/page.tsx`
- Repro: register, then open `/tracks/backend/1` without enrolling: `main` had 7 characters.
- Impact: a blank screen on a normal path; the learner cannot tell why nothing is there.
- Fix: an explicit not-enrolled state with the reason and a link back to the track.
- Test: `e2e/flow.spec.ts::every route renders content, and an unknown route shows the not-found page`
  (fails on the old code: "blank screen at /tracks/backend/1")

### [Medium] UI-04 — three class names resolved to nothing
- Where: `app/tracks/[slug]/[order]/test/test-form.tsx` (`quiz`, `q`, `opt`)
- Repro: `node scripts/check-classes.mjs` -> `MISSING .quiz .q .opt`, exit 1.
- Impact: the 20-question test rendered as an unstyled list.
- Fix: the three rules added to `app/globals.css`; the script now runs in CI.

### [Medium] API-03 — registration confirmed whether an address exists
- Where: `app/actions.ts` `register`
- Repro: register a taken address -> "الإيميل ده مسجل قبل كده".
- Fix: one generic failure message for a taken address and for a failed create; the real reason
  goes to `SecurityEvent` as a hash, not to the browser.
- Test: `e2e/flow.spec.ts::registering an existing address does not confirm that the account exists`

### [Medium] API-06 — the topic tick was a read-modify-write toggle
- Where: `lib/progress.ts`, `app/actions.ts`, `app/tracks/[slug]/[order]/page.tsx`
- Repro: two fast clicks on two topics left one tick: both requests read the same JSON column and
  the second overwrote the first. Re-submitting the same form flipped the tick back.
- Fix: the browser sends the state it wants (`done=1|0`) and each tick is its own `TopicTick` row
  with a unique key, so the write is atomic and repeatable.
- Test: `tests/security.test.ts::sending the same state twice leaves one tick, not two flips`

### [High] API-01 — only sign-in had a rate limit
- Where: `app/actions.ts`, `lib/ratelimit.ts`
- Fix: every action has a budget in SQLite (`ACTION_LIMIT` 60/15 min, `REGISTER_LIMIT` 30/h). With
  no trusted proxy there is no per-client address, so the bucket is site-wide and the ceiling is
  ten times higher; that is stated in the code and in LIMITATIONS.md.
- Test: `tests/ratelimit.test.ts` (limiter maths) plus the lockout e2e test.

### [Medium] LOG-01 — auth and authorization failures left no record
- Where: `lib/security-log.ts`, `app/actions.ts`
- Fix: `SecurityEvent` rows for `login_failed`, `login_locked`, `register_refused`,
  `write_refused`, `test_refused`, `rate_limited`. Identifiers are stored as a 12-character hash;
  no email, no password, no token.
- Test: `tests/security.test.ts::the security log stores references, not values`

### [Medium] INPUT-08 — a topic key from the browser was stored unchecked
- Where: `lib/progress.ts` `setTopicDone`
- Repro: post `key=9:9` -> the row was written.
- Fix: the key must address a real item in that phase's topic list, else `BAD_TOPIC`.
- Test: `tests/security.test.ts::a key that is not a real topic is refused instead of stored`

## Open

### [High] DEP-01 — the Next chain is fixed; the Prisma CLI chain is still open
- Where: `package-lock.json`
- Was: `npm audit --omit=dev --audit-level=high` -> 6 vulnerabilities (1 moderate, 5 high):
  `postcss` 8.4.31 nested inside `next`, and `deepmerge-ts` / `effect` under `@prisma/config`.
- Fixed in this pass: `next@15.5.29` -> `next@16.5.1` (with `eslint-config-next@16.5.1`, and
  `eslint.config.mjs` moved to the flat configs v16 ships instead of `FlatCompat`). The postcss
  advisory is gone: `npm audit --omit=dev --audit-level=high` now reports 4 high, 0 moderate.
- Still open: the Prisma CLI chain (`prisma`, `@prisma/config`, `deepmerge-ts`, `effect`). Its only
  published fix is `prisma@7`, a breaking major, and the vulnerable code runs at build time on our
  own schema, not on request data.
- Compensating control: `npm audit --omit=dev --audit-level=high` runs in
  `.github/workflows/security.yml` against `docs/audit/dep-baseline.json` and fails on any advisory
  not in that baseline, so the list cannot grow silently.
- Owner: Mohamed. Review date: before any hosting decision or the next Prisma upgrade window.
