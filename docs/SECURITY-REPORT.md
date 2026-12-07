# Security audit report — masar

| | |
| --- | --- |
| Project / repo | masar (Next.js 16 + Prisma + SQLite, local only) |
| Commit audited | the commit that adds this file (see `git log -1 -- docs/SECURITY-REPORT.md`) |
| Date | 7 December 2026 |
| Auditor | Instinct task agent, against `docs/SECURITY-STANDARD.md` v1.0 |
| Items run | 89 |
| PASS | 55 |
| FAIL found | 11 |
| Fixed in this pass | 11 |
| N/A (with reason) | 19 |
| Open | 0 (DEP-01 closed later the same day: `prisma@7.10.1` + an `effect` override, `npm audit` 0) + 4 items proven only in part |

## Where the 19 N/A items come from

This app is local-only by Mohamed's decision (Dec 6): no hosting, no mail, no payments, no
uploads, no admin panel, no queue, no third party. So the items that audit those surfaces have
nothing to audit:

- UPL-01..05 (no file upload anywhere: `rg -n "formData\(\)\.get\('file'|->file\(|move_uploaded" app lib` is empty)
- AUTH-06, AUTH-09, AUTH-10 (no password reset, no email verification, no admin/MFA — features, not bugs)
- AUTHZ-03, AUTHZ-08 (no admin routes, no jobs, no webhooks)
- INPUT-04 (no markdown or rich text is rendered)
- WEB-02, OPS-08 (no API routes, no third-party integration)
- API-02, API-05 (no JSON API; pages render fixed-size lists)
- OPS-01..04, OPS-06, OPS-07 (no deployment, no TLS terminator, no backups, no queue, no deploy pipeline)
- LOG-03 (no monitoring service to attach an alert to)
- UI-07 (single theme; `prefers-color-scheme` is not used)
- UI-08 (no remote images)

## Proven in part

- INPUT-07: `serverActions.bodySizeLimit: '128kb'` is set in `next.config.mjs`; I did not get a
  413 out of a 20 MB post before this run ended.
- WEB-01: cookie is `SameSite=Lax` and Next rejects a server-action POST whose Origin does not
  match; neither was exercised with a cross-origin probe in this run.
- LOG-04: the only destructive action is a topic untick; it is idempotent and logged as a write,
  but there is no separate audit table for it.
- DEP-04: `npm outdated` was not run.

## Re-run after the fixes

`npm run lint` 0, `npx tsc --noEmit` 0, `npx vitest run` 54 tests in 9 files, `npx playwright test`
15 tests, `node scripts/check-classes.mjs` 0 missing. Numbers are from this machine; CI runs the
same commands in `.github/workflows/ci.yml` and `.github/workflows/security.yml`.
