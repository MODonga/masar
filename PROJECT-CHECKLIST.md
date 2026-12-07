# Masar Backend curriculum: project checklist
For the car e-commerce project and the portfolio site. Rule from Mohamed (WhatsApp, Dec 5, 21:40): we never teach in Masar what our own projects do not practice. Audit each project against this list, fix what fits before Dec 12, and write honestly in LIMITATIONS.md what does not.

Source: the Backend Engineering curriculum Mohamed pasted (phases 5, 7, 8, 9, 10, 11, 12; data in /downloads/masar/content/backend.json). Status of the source: written by another AI, not independently verified by us. Item names are copied from it; the "How to check" column is my wording, not from the curriculum. Where a project does not use a technology (the curriculum says Laravel/PHP, a project may use Node or Next.js only), mark "N/A (different stack)" with the equivalent you used, not "Done".

How to fill each row: status = Done / Partial / Missing / N/A, plus one line of evidence (file path, test name, or URL). Do not mark Done without evidence.

## A. Security (curriculum phase 7, Security Engineering)
Pass criterion from the curriculum: "you can identify threats, test your own app, prevent the common vulnerabilities and explain why the protection works."

| Item | How to check | Status | Evidence |
|---|---|---|---|
| OWASP Top 10 reviewed | Walk the list against the app, note each | | |
| SQL Injection | All queries parameterized or through ORM; one test with a malicious input | | |
| XSS and output encoding | User text rendered escaped; test with a script string | | |
| CSRF | State-changing requests protected (token or SameSite cookie plus check) | | |
| SSRF | No server fetch of user-supplied URLs, or allowlist | | |
| IDOR / Broken Access Control | User A cannot read or edit user B's order/data; test it | | |
| Authentication and authorization vulnerabilities | Login, admin routes, role checks tested | | |
| Session security | httpOnly, secure, sameSite cookies; expiry | | |
| Password hashing | bcrypt/argon2, never plain; no password in repo | | |
| Secure file uploads | Type and size limits, stored outside web root, or no uploads | | |
| API security, CORS | CORS not open to *, auth on every private endpoint | | |
| Rate limiting | Login or API limited, or listed in LIMITATIONS | | |
| Secrets management | Secrets only from env, .env.example without real values, nothing in git history | | |
| Input validation | Server-side validation on every input | | |
| Security headers | CSP/HSTS/X-Frame-Options/etc., or listed in LIMITATIONS | | |
| Dependency vulnerabilities | npm audit / composer audit run, results recorded | | |
| Logging and auditing | Admin and status changes logged | | |
| Security report | A short written report of what was tested and fixed (the curriculum's project does this per vulnerability) | | |

## B. Testing and quality (phase 8, Testing and Software Quality)
Pass criterion: "you can catch errors before users do and change code without fear of breaking existing features."

| Item | How to check | Status | Evidence |
|---|---|---|---|
| Unit tests | Business rules (pricing, stock, status transitions) | | |
| Integration / feature / API tests | Main endpoints with a real DB | | |
| End-to-end tests | Playwright on the main user flow | | |
| Database testing | Real DB, not mocks, for stock/orders | | |
| Concurrency test | Two buyers, one last item (the curriculum also covers race conditions in phase 10) | | |
| Static analysis | Linter and type check pass (eslint, tsc, PHPStan or equivalent) | | |
| Regression tests | Every fixed bug gets a test | | |
| Code coverage | A number is reported, even if low | | |
| Tests run in CI | A pipeline runs them on every push | | |
| Test run recorded | Last full run output saved (counts, date) | | |

## C. Architecture and API (phase 5, Backend Architecture and API Development; phase 11)
Pass criterion: "you can turn app requirements into a clear API design, then implement it in an organized and secure way."

| Item | How to check | Status | Evidence |
|---|---|---|---|
| Layered structure / MVC | Routes, controllers, services, data layer separated | | |
| RESTful API design | Resource names, verbs, status codes consistent | | |
| Request validation and error handling | Same error shape everywhere | | |
| Pagination, filtering, sorting | On every list endpoint | | |
| Authentication and RBAC | Roles (e.g. owner/staff/customer) enforced on the server | | |
| API documentation | OpenAPI/Swagger or a clear endpoint table | | |
| Idempotency, webhooks, rate limiting | Used or listed as not done | | |
| Requirements written (functional and non-functional) | A short requirements/design note in the repo | | |
| Design decisions explained | Why this stack, trade-offs and risks (ADR-style notes are enough) | | |
| SOLID / clean structure | Honest note on where code does not follow it | | |
| Observability: logging | Meaningful logs; metrics/alerts listed as not done if so | | |
| Performance: query optimization, caching | Slow queries checked, indexes on filtered columns | | |

## D. Documentation and job readiness (phases 9 and 12)
Curriculum "final outputs": 3 strong projects instead of 15 small ones; organized GitHub; published and testable projects; clear documentation; API documentation; tests; CI/CD; professional portfolio.

| Item | How to check | Status | Evidence |
|---|---|---|---|
| Project README | What it is, how to run, screenshots, stack | | |
| Technical documentation | Architecture and data model described | | |
| LIMITATIONS.md | Honest list: demo payment, demo data, missing items from this list | | |
| Git workflow | Meaningful commits; branches/PRs if used | | |
| Docker / Docker Compose | One command to run locally | | |
| Environment configuration | .env.example, config by environment | | |
| CI/CD pipeline | GitHub Actions: install, lint, test, build | | |
| Backups and rollback | Described, or listed as not done | | |
| Deployment | Mohamed said local-only for now (Dec 5, 21:26): mark "N/A, ready to host later" and note what is ready | | |

## Report template (per project, send to Main)
- Matched: items Done, with evidence.
- Fixed: items you fixed for this audit.
- Still missing: items Missing/Partial, each also listed in LIMITATIONS.md.
- N/A: items that do not apply (different stack), with the equivalent used.
Do not widen project scope past Dec 12 without telling Main first.

## Accuracy notes
- The curriculum's own durations (9-12 months, 936 hours) are inconsistent and unverified. Not used here.
- Items are generic industry topics; I did not check each against an authoritative source (for example the current OWASP list). Before Masar teaches a topic, its resource links need verification. Flag anything you find wrong.
