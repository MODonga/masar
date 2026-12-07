# Limitations (Masar, as of Dec 6, 2026)
Honest list of what this project does not do yet.

## What is finished and verified
- Platform: Next.js 15 + TypeScript + Prisma/SQLite, phase gating, 5-part grading, topic checklist, repo static check, RTL UI, Playwright 5/5, vitest 25/25, clean production build. Local only, not hosted.
- Backend phase 1 and 2: 20 + 20 lessons, one per sourced topic.
- Backend phase 3: 26 of 30 sourced topics have lessons (the 4 left need engines this machine does not have: deadlock needs two sessions, replication needs two nodes, Redis and MongoDB need their own servers).
- Source registry: 77 entries, each fetched live on 2026-12-06 (HTTP 200, page title and date stored). Primary source for phase 3 is the official PostgreSQL 19 documentation (26 pages), plus redis.io and mongodb.com.
- Every lesson's example was really executed: PHP 8.4.1 (php-wasm) for PHP, PostgreSQL 19 (PGlite, WASM) for SQL. `node content-src/run_lessons.mjs` and `node content-src/run_lessons_sql.mjs` re-run every example and fail if the stored output drifts. Nothing is hand-written output.

## What is not done
- Counted: 11 tracks, 134 phases (Backend is 14 phases, each other field 12). Backend phases 7-8 (Node.js, NestJS) and the Web Frontend and UI Design fields exist as titles only, with zero topic items. The other fields still have zero topic items: only 12 phase titles, tools, projects and a mastery line each.
- 66 lessons exist in Backend (phases 1-3). Every other topic has a name and (where a source exists) a link, no lesson.
- Topics with no official documentation show "مفيش مصدر رسمي" and have no lesson. Currently: Normalization (1NF/2NF/3NF) and ERD & Schema Design in phase 3, plus the theory-only topics of phases 1-2 (Big O, recursion, trees, graphs, SOLID).
- Lessons were not run on Mohamed's machine, and no MySQL/MongoDB/Redis server was used. Redis and MongoDB topics in phase 3 have sources but no lessons, because there is no engine here to execute their examples.
- Curriculum skeleton (phase titles, projects, grading weights) comes from two text files Mohamed pasted, written by another AI chat, and is not independently verified.
- Durations are estimates; the Backend file gives two inconsistent ones (9-12 months, and 936 hours at 6h/day).

## Stack decisions (Mohamed, Dec 6)
Final stack per field:
- Backend: PHP/Laravel + Node.js + NestJS (phases 1-6 PHP/Laravel, 7 Node.js, 8 NestJS, then the shared backend phases 9-14).
- Web Frontend: JavaScript/TypeScript, React, Next.js (separate field, 12 phases).
- Mobile: React Native + TypeScript. Desktop: Electron + TypeScript.
- UI Design: Figma, design systems, WCAG (separate field, 12 phases).
- QA Automation: JavaScript/TypeScript (Playwright, Cypress, Jest).
- DevOps: Linux, Bash, Python. Data Engineering: Python, SQL. Odoo: Python.
- Penetration Testing: Kali Linux. Game Development: Unity/C# (unchanged).
So the languages in play are PHP, JavaScript/TypeScript and Python, each confined to the fields above.

## Known gaps in the platform itself
- Scoring is entered by the learner. No auto-graded quiz, no code-challenge runner.
- The "project and practical must pass" threshold (60/100) is my assumption; the source gives no number.
- The phase page only stores the repo link the learner types. There is no automatic check any more: the button, the checker code and its tests were removed on Mohamed's request (Dec 6).
- Nothing inspects the linked repo: no file listing, no secret scan, no test run, no code review. The link is a note for the learner only.
- Auth is email + password with a signed session cookie. No password reset, no email verification, no login rate limiting, no security headers, no audit log yet (see PROJECT-CHECKLIST.md).
- SQLite for app data; no MySQL setup yet. Outline-only stages are labelled in the UI (badges, banner, "(عنوان بس)") rather than looking finished.

## Source policy
- Primary source is always the official documentation, version-pinned where the version matters, fetched and confirmed live before it is used. Blog posts and tutorials are never a primary source.
- For topics with no official documentation, a lesson ships only if it can be grounded in a source that was actually fetched (a university course page or a standards body), and the UI labels that source type honestly ("مصدر جامعي:" / "مصدر موثوق:") instead of calling it official. Otherwise the topic stays without a lesson.
- Nothing is marked verified unless it was verified. The audit rule: every existing lesson must be one I can stand behind, otherwise it is removed and the removal is reported.
