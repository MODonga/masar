# Limitations (Masar, as of Dec 7, 2026)

Honest list of what this project does and does not do yet. Every number here was counted
from `content/*.json` or read from a real run, not estimated.

## What is finished and verified

- Platform: Next.js 16.5.1 + TypeScript 5.9.3 + Prisma 7.10.1/SQLite (driver adapter
  `@prisma/adapter-better-sqlite3` over `better-sqlite3`), phase gating, quiz-only grading
  (20 questions drawn from the phase bank, 90% to pass, best attempt counts), topic
  checklist, RTL UI. Local only, not hosted (Mohamed's decision, Dec 6).
- Checks that pass, locally and in GitHub Actions on the last pushed commit: `npm run lint`
  0 errors, `npx tsc --noEmit` 0, `npx vitest run` 54 tests in 9 files, `npx playwright test`
  14 tests, `npx next build` clean. Seed from a deleted database: 11 tracks, 134 phases, 877 sources,
  611 lessons, 1833 questions.
- Dependency audit: `npm audit` and `npm audit --omit=dev` report **0 vulnerabilities** (all
  severities). On 7 Dec before this upgrade it was 4 high (`prisma`, `@prisma/config`,
  `deepmerge-ts`, `effect`); `prisma@7.10.1` removed three of them, and `effect` is pinned to
  3.22.6 by an npm `overrides` entry because `@prisma/config@7.10.1` pins the vulnerable 3.20.0.
  DEP-01 is closed; `docs/audit/dep-baseline.json` is now `{}`, so any new advisory fails CI.
- Two CI workflows, both green on the last pushed commit: `ci` (install, prisma generate, lint, tsc,
  db push, seed, vitest, build, playwright) and `lesson-engines` (Redis 8, MongoDB 8.0 and Odoo 18 + PostgreSQL 16 as
  service containers, then `scripts/verify-engines.mjs` re-runs 23 lessons and fails the job
  when a recorded output stops matching).
- Content: 877 sources, each fetched live with HTTP 200, page title and date stored.
  611 lessons, all `published` (no drafts), each with exactly 3 questions (1833 total), and
  every `expected` output came from a real run: PHP (php-wasm 8.4.1), SQL (PGlite 0.6.1,
  PostgreSQL 19), JavaScript (node 22), TypeScript/React (tsx + jsdom), Python 3.10.12,
  Bash, C# (dotnet 9.0.321), Spark (pyspark 4.2.1 + JRE 17), Redis 8.12.1, MongoDB 8.0.38,
  Odoo 18.0 on PostgreSQL 16.4.

## What is not done

- **Mail delivery needs a key and, for anyone but the account owner, a domain.** Confirmation and
  password-reset links are generated and stored without one (the send is logged as
  `mail: not configured`), so the flows are testable end to end offline, but no message leaves the
  machine until `RESEND_API_KEY` is set, and Resend only delivers beyond the account owner's own
  address from a verified domain.
- **Coverage.** 134 phases hold 1926 topic items. 611 of them (32%) have a lesson; **1315
  (68%) have a name and, where one exists, a source link, and no lesson.** The biggest
  blocks are the field phases whose tools have no runner here (Docker, Unity, Kali, Figma,
  AWS, Terraform, Kubernetes).
- **56 of 1926 topic items (3%) have no official source at all.** They show "مفيش مصدر
  رسمي" in the UI and carry no lesson.
- **CI verifies 23 of 611 lessons (4%).** The other 588 are re-run by
  `handoff/verify_part.mjs` on this machine only; there is no GitHub job for
  php/sql/js/ts/react/python/bash/csharp yet.
- The curriculum skeleton (phase titles, projects, grading weights) comes from two text
  files Mohamed pasted, written by another AI chat, and is not independently verified.
- Durations are estimates in one format (`X–Y شهر`) for all 11 tracks. The source text gave the
  Backend track two figures that do not agree (9-12 months and 936 hours at 6h/day), so its range
  now comes from the curriculum's own phase list, which labels 14 phases الشهر 1..14: `12–14 شهر`.
  The 936-hour figure is not shown anywhere; it stays recorded here as a known mismatch in the
  source text.
- Nothing inspects the repo link the learner saves: no file listing, no secret scan, no test
  run. It is a note for the learner only. The automatic check was removed on Mohamed's
  request (Dec 6).
- Auth is email + password with a signed session cookie and a DB-backed sign-in throttle
  (5 failed attempts per account and 50 per IP in 15 minutes). Security headers are set in
  `next.config.mjs` (HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`) and the CSP is
  built per request in `middleware.ts` with a nonce and no `'unsafe-inline'` for scripts or styles
  (`.github/workflows/security.yml` fails the job if either comes back). Still missing and left as
  features, not bugs (Mohamed, Dec 7): password reset, email verification, roles/admin, CSRF
  tokens, audit log.
- **Proxy assumption for the sign-in throttle.** `x-forwarded-for` is only read when
  `TRUSTED_PROXY=1` (or `true`) is set in the environment; otherwise every request is keyed
  as `direct` and the 50-per-IP limit becomes one site-wide bucket. Behind a real proxy
  (nginx, Cloudflare) set `TRUSTED_PROXY=1`; on a directly exposed server leave it unset,
  because then the header is client-controlled and can be forged to dodge the limit.
- SQLite for app data; no MySQL/PostgreSQL setup for the app itself.

## Stack decisions (Mohamed, Dec 6)

Final stack per field:
- Backend: PHP/Laravel + Node.js + NestJS (phases 1-6 PHP/Laravel, 7 Node.js, 8 NestJS, then
  the shared backend phases 9-14).
- Web Frontend: JavaScript/TypeScript, React, Next.js (separate field, 12 phases).
- Mobile: React Native + TypeScript. Desktop: Electron + TypeScript.
- UI Design: Figma, design systems, WCAG (separate field, 12 phases).
- QA Automation: JavaScript/TypeScript (Playwright, Cypress, Jest).
- DevOps: Linux, Bash, Python. Data Engineering: Python, SQL. Odoo: Python.
- Penetration Testing: Kali Linux. Game Development: Unity/C# (unchanged).

## Source policy

- Primary source is always the official documentation, version-pinned where the version
  matters, fetched and confirmed live before it is used. Blog posts and tutorials are never
  a primary source.
- For topics with no official documentation, a lesson ships only if it can be grounded in a
  source that was actually fetched (a university course page or a standards body), and the
  UI labels that source type honestly ("مصدر جامعي:" / "مصدر موثوق:") instead of calling it
  official. Otherwise the topic stays without a lesson.
- Nothing is marked verified unless it was verified. A lesson whose recorded output cannot be
  reproduced is fixed or removed, and the change is reported.

## Known issues

- **The `effect` override is a version Prisma does not test against.** `@prisma/config@7.10.1`
  pins `effect@3.20.0`, which CVE-2026-121707 (ReDoS in `Schema.TemplateLiteral`, patched in
  3.22.1) covers. `package.json` pins `effect` to `3.22.6` instead. It is the same 3.22 line and
  `prisma generate`, `prisma db push` and `prisma --version` all run clean against it, but the
  correct long-term fix is a Prisma release that bumps the pin itself; drop the override then.
  Nothing in the app imports `effect`: it is only reachable through the Prisma CLI reading our own
  `prisma.config.ts`, never through request data.
- **The Prisma 7 upgrade moved things that a reader of older notes will look for.** The client is
  generated into `lib/generated/prisma` (gitignored, rebuilt by `postinstall` and by `npm run
  build`), `package.json` is now `"type": "module"`, and the CLI config plus the database URL live
  in `prisma.config.ts`. `.env` is no longer read by Prisma itself: `prisma.config.ts`,
  `scripts/seed.ts` and `tests/setup.ts` load it with `dotenv`.

- **The end-to-end suite blocks again, and it no longer asserts on the URL after submit.** It was
  quarantined for a few hours on 7 Dec 2026 because in CI the submit step never reached the phase
  page within 30s while the same commit was green three times locally. The test now waits on the
  result the page renders (`أعلى نتيجة: N%`, which only exists once the attempt is stored) with a
  60s timeout, and CI gets one retry. The submit navigation is client-side and can be slow on a
  loaded runner; the stored score is the thing that matters, and it is what the test checks.
