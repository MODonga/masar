# SECURITY-STANDARD.md

The one security audit standard for every project we build. Run it top to bottom on each repo before delivery, and again after any change that touches auth, data access, uploads, dependencies or deployment.

**Owner:** Mohamed Elsayed · **Version:** 1.0 · **Written:** 7 December 2026

---

## How to run this audit

Every item has the same four parts:

| Part | Meaning |
| --- | --- |
| **What to check** | the property that has to hold |
| **Verify** | the command or test that proves it, copy-paste ready |
| **Fix pattern** | the shape of the correct fix |
| severity tag | what it costs when the item fails |

Four rules:

1. **Evidence or it did not happen.** Every item closes as PASS, FAIL or N/A, with the command output or test name in the evidence log. A fix without a test that fails on the old code is not a fix.
2. **Fix forward, never silently.** Every FAIL becomes a line in `docs/SECURITY-FINDINGS.md`: severity, repro, commit that fixed it.
3. **Re-run the whole list after the fixes.** Fixes create new surface.
4. **No downgrading to close an item.** If it truly does not apply, write N/A and the reason.

### Severity scale

| Severity | Meaning | Examples | Ship? |
| --- | --- | --- | --- |
| `Critical` | account takeover, auth bypass, cross-user data access, secret exposure, remote code execution | secret in the client bundle, IDOR on a write, weak password hashing | never |
| `High` | privilege escalation with a precondition, stored XSS, unauthenticated write, dead auth path, exploitable CVE | missing ownership check on a subresource, logout that leaves the token alive | never |
| `Medium` | abuse that needs a victim or volume, information disclosure, hardening gap | missing rate limit, missing security headers, stack traces in errors | fix before launch |
| `Low` | hygiene, defence in depth, cosmetic risk | verbose `Server` header, missing `Permissions-Policy` | fix in the next pass |

---

## The classes we have already hit

These are not theory. Each one shipped in one of our own repos, so each one gets an item and a regression test.

| Class | Why it happens | Item |
| --- | --- | --- |
| Trusting a client-supplied id on a write | the body carries `user_id` / `student_id` and the controller uses it | AUTHZ-01 |
| Missing authorization or ownership check on a write | `auth` middleware proves *someone* is logged in, not *who owns this row* | AUTHZ-02, AUTHZ-05 |
| Missing rate limits | throttling is added per route late, or not at all | API-01, AUTH-02 |
| Hardcoded or dead API hosts | a base URL written into a component, pointing at a host that no longer resolves | SEC-06 |
| CSS classes that silently resolve to nothing | class names typed from memory in a Tailwind/CSS-module project; nothing errors | UI-04 |
| States that render a blank screen | a branch returns `null` or crashes on an empty list / unknown question type | UI-02 |
| Timer and listener leaks | `setInterval` in an effect with no cleanup, listeners added on mount only | UI-06 |
| Dark-mode flash before hydration | theme read in an effect, so the first paint is light | UI-07 |
| Missing security headers | headers never configured at the app or the proxy | HDR-01 |
| Secrets reachable from the client bundle | a server value read through `NEXT_PUBLIC_*` or inlined into a client component | SEC-01 |
| Open redirects | `?next=` / `?redirect=` used directly in a redirect | WEB-05 |
| Unvalidated file uploads | extension trusted, content type trusted, file stored where it executes | UPL-01 |
| Known-CVE dependencies | lockfile never audited, majors years behind | DEP-01 |
| Logout that does not revoke | token deleted from local storage only, still valid server-side | AUTH-04 |

---

## Phase 0 — Prepare the audit

Nothing here is a finding. This is the rig the rest of the list runs on.

```bash
# 1. Clean clone, no stale node_modules or vendor
git clone <repo> audit && cd audit
cp .env.example .env                      # never copy a real .env into an audit clone

# 2. Install exactly what the lockfile pins
composer install --no-interaction --prefer-dist   # Laravel
npm ci                                            # Next.js

# 3. Evidence directory, one per project
mkdir -p docs/audit/$(date +%F)

# 4. Two real accounts to test with: A (normal) and B (normal, different tenant/user)
#    plus ADMIN if the app has one. Create them by hand in the running app.
export API=http://localhost:8000/api
export WEB=http://localhost:3000
export TOKEN_A=...   # A's bearer token or session cookie
export TOKEN_B=...
export TOKEN_ADMIN=...
```

Tooling the list assumes: `rg` (ripgrep), `jq`, `curl`, `git`, and Playwright for the browser checks.

---

## Phase 1 — Map the attack surface

You cannot audit routes you have not listed. Do this first; every later phase refers to the inventory.

#### MAP-01 · Every route is listed with its auth requirement · `High`

**What to check:** a generated route inventory exists, and every route that is not public sits behind an auth guard. Undocumented routes are where the unauthenticated writes live.

**Verify:**
```bash
# Laravel: every route with its middleware
php artisan route:list --json | jq -r '.[] | "\(.method) \(.uri) [\(.middleware|join(","))]"' > docs/audit/$(date +%F)/routes.txt
# routes with no auth-ish middleware at all
php artisan route:list --json | jq -r '.[] | select((.middleware|join(","))|test("auth|signed|guest")|not) | "\(.method) \(.uri)"'

# Next.js: every route file
find app pages -name 'route.ts' -o -name 'route.js' -o -name 'page.tsx' -o -name 'page.jsx' 2>/dev/null | sort
# server actions and handlers that skip the session
rg -n "export async function (POST|PUT|PATCH|DELETE)" app --glob '!node_modules'
```
Read the output and mark each row `public` or `auth`. Any row you cannot classify is a finding.

**Fix pattern:** one guard at the boundary, not per handler. Laravel: `Route::middleware('auth:sanctum')->group(...)` around everything private. Next.js: a `middleware.ts` matcher plus a `requireSession()` helper called at the top of every handler and server action.

#### MAP-02 · The data inventory says what personal data exists and where · `Medium`

**What to check:** a short table of what the app stores about a person (email, phone, password hash, tokens, progress, uploads), which table or store holds it, and who may read it. Without it, "is this exposure serious" is guesswork.

**Verify:**
```bash
# Laravel: columns that look personal
rg -n "email|phone|password|token|address|national|birth" database/migrations | sort
# Next.js/Prisma or Drizzle
rg -n "model |@db\.|String|DateTime" prisma/schema.prisma 2>/dev/null | head -50
```
Write the table into `docs/audit/data-inventory.md`. Every column that appears there must be covered by an authorization item.

**Fix pattern:** classify each field `public`, `internal`, `personal`, `secret`. Anything `personal` or `secret` never leaves the server without an ownership check and never reaches a log or a client component.

#### MAP-03 · Trust boundaries are written down · `Medium`

**What to check:** which parts of the system trust which. Browser → API, API → database, API → third party, webhook → API, admin panel → API.

**Verify:** read the deployment diagram (or draw one) and answer for each arrow: what authenticates it, what validates its payload, what limits it.

**Fix pattern:** each boundary gets exactly one enforcement point: session/token check, schema validation, rate limit, signature check for webhooks. Document the point next to the arrow.

---

## Phase 2 — Secrets and configuration

#### SEC-01 · No secret value reaches the client bundle · `Critical`

**What to check:** no API key, private token, database URL or signing secret is inlined into JavaScript the browser downloads. In Next.js this is the classic `NEXT_PUBLIC_*` mistake and the "server component imported into a client component" mistake.

**Verify:**
```bash
# anything marked public that looks like a credential
rg -n "NEXT_PUBLIC_[A-Z0-9_]*(SECRET|KEY|TOKEN|PASSWORD|PRIVATE|DSN)" -g '!node_modules' -g '!.next' .
# build, then hunt the real values inside the shipped JS
npm run build
for v in $(rg -o --no-filename "^(APP_KEY|DB_PASSWORD|.*_SECRET|.*_TOKEN)=(.+)$" -r '$2' .env 2>/dev/null); do
  rg -l --fixed-strings "$v" .next/static && echo "LEAKED: value from .env is in the client bundle"
done
# the blunt check: any long high-entropy literal in client code
rg -n "['\"][A-Za-z0-9_\-]{32,}['\"]" app components lib --glob '!node_modules'
```
For Laravel the equivalent is `config('services.x.secret')` used inside anything returned by an API resource, or `VITE_*` in a bundled frontend.

**Fix pattern:** secrets are read only in server code (`process.env.X` in a server component, route handler, server action, or `config/`). The client gets a boolean or a public identifier, never the value. Add `NEXT_PUBLIC_` only to values you would print on the page.

#### SEC-02 · No secret is committed to the repo or its history · `Critical`

**What to check:** `.env`, keys, tokens and private keys are untracked, and were never committed in the past (history survives a delete).

**Verify:**
```bash
git ls-files | rg -n "\.env$|\.env\.|\.pem$|\.key$|id_rsa|credentials" && echo "TRACKED SECRET FILES"
git log --all --oneline -- .env .env.local '*.pem' '*.key'
rg -n --hidden -g '!.git' -g '!node_modules' "(sk_live_|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|ghp_[A-Za-z0-9]{36})"
```
**Fix pattern:** add to `.gitignore`, remove from the index with `git rm --cached`, rotate the exposed credential the same day (assume it is public), and only then decide whether history rewriting is worth it.

#### SEC-03 · `.env.example` is complete and carries no real values · `Medium`

**What to check:** a new developer can boot the project from the example file, and the example holds placeholders only.

**Verify:**
```bash
# every key the code reads must exist in the example
rg -o --no-filename "env\(['\"]([A-Z0-9_]+)" -r '$1' app config routes resources | sort -u > /tmp/used
cut -d= -f1 .env.example | sort -u > /tmp/example
comm -23 /tmp/used /tmp/example   # used but undocumented
rg -n "=(.{8,})$" .env.example    # long values that look real
```
**Fix pattern:** placeholder values (`changeme`, empty), one line per key, a comment for anything non-obvious.

#### SEC-04 · Debug mode and stack traces are off in production · `High`

**What to check:** errors return a generic body; no framework debug page, no SQL, no file paths, no env dump.

**Verify:**
```bash
rg -n "APP_DEBUG|APP_ENV" .env.example config/app.php
rg -n "debug\s*:\s*true" next.config.* 
curl -s -o /dev/null -w '%{http_code}\n' "$API/this-route-does-not-exist"
curl -s "$API/this-route-does-not-exist" | rg -i "stack|vendor/|at Object|sqlstate" && echo "LEAKS INTERNALS"
```
**Fix pattern:** `APP_DEBUG=false`, `APP_ENV=production` in the deployed environment, a global exception handler that returns `{message, code}` and logs the detail server-side. Next.js: no `debug: true`, and route handlers wrap in try/catch returning a generic 500.

#### SEC-05 · Values exposed to the client are deliberately public · `Medium`

**What to check:** every `NEXT_PUBLIC_*` / bundled config value is safe to publish (site URL, publishable key, analytics id). Anything else is a mistake.

**Verify:**
```bash
rg -n "NEXT_PUBLIC_[A-Z0-9_]+" -g '!node_modules' -g '!.next' . | sort -u
```
For each: would you be comfortable if it were printed on the home page?

**Fix pattern:** keep the public list short and named (`NEXT_PUBLIC_SITE_URL`). Everything else is server-only and reaches the browser through a response the server chose to send.

#### SEC-06 · No hardcoded or dead API hosts · `High`

**What to check:** every base URL comes from configuration, and every configured host actually answers. A dead host is a silent outage and often a leftover development address.

**Verify:**
```bash
rg -n "https?://" app components lib src --glob '!node_modules' --glob '!*.md' | rg -v "schema.org|w3.org|localhost"
# every configured base URL must answer
for u in $(rg -o --no-filename "https?://[a-zA-Z0-9._\-]+" -g '!node_modules' -g '!.next' . | sort -u); do
  printf '%s ' "$u"; curl -s -o /dev/null -m 8 -w '%{http_code}\n' "$u" || echo DEAD
done
```
**Fix pattern:** one config module (`lib/config.ts` / `config/services.php`) exporting validated base URLs, read from env, failing fast at boot when missing. A dead host becomes a startup error, not a 500 in production.

#### SEC-07 · Secrets are not written to logs or error trackers · `High`

**What to check:** request logging excludes bodies, headers and query strings that carry tokens; exception handlers scrub credentials.

**Verify:**
```bash
rg -n "Log::(info|debug|error)\(|console\.(log|error)\(" app src lib --glob '!node_modules' | rg -i "token|password|secret|authorization|otp|code"
rg -n "dd\(|dump\(|var_dump|console\.log" app src --glob '!node_modules' | head -30
```
**Fix pattern:** log identifiers, not credentials. A redaction list at the logger: `password`, `token`, `authorization`, `cookie`, `secret`. Strip `Authorization` before any request dump.

#### SEC-08 · Credentials are least-privilege and rotatable · `Low`

**What to check:** the DB user is not `root`, the GitHub/deploy token is scoped to the repos it needs, and each credential has an owner and a rotation date.

**Verify:** read the deployment env, the DB grants (`SHOW GRANTS`), and the token scopes. Write the result in `docs/audit/credentials.md`.

**Fix pattern:** one credential per purpose, minimum scope, documented rotation, revoked when a task ends.

---

## Phase 3 — Authentication

#### AUTH-01 · Passwords are hashed with a current KDF and a sane cost · `Critical`

**What to check:** bcrypt/argon2id, never MD5/SHA1/plain. Cost tuned so a login takes 100–400 ms.

**Verify:**
```bash
rg -n "Hash::make|bcrypt|Argon2|argon2" app | head
rg -n "'driver'\s*=>" config/hashing.php
rg -n "md5\(|sha1\(|hash\('sha" app
php artisan tinker --execute 'dump(config("hashing"));'
```
**Fix pattern:** `HASH_DRIVER=bcrypt` (or argon2id), `rounds=12`, and a migration path that rehashes on next login if the algorithm changes.

#### AUTH-02 · Login is rate limited per account and per IP · `High`

**What to check:** both counters exist, are stored where they survive a restart, and return 429 with `Retry-After`. Per-IP alone lets a botnet spray one account; per-account alone lets one IP spray many.

**Verify:**
```bash
rg -n "RateLimiter::for|throttle:" app routes | head -20
# behavioural test: 10 bad logins for one account, then a correct one
for i in $(seq 1 10); do
  curl -s -o /dev/null -w "%{http_code} " -X POST "$API/login" -H 'Content-Type: application/json' \
    -d '{"email":"a@test.dev","password":"wrong"}'
done; echo
curl -s -o /dev/null -w "correct-after-lockout: %{http_code}\n" -X POST "$API/login" \
  -H 'Content-Type: application/json' -d '{"email":"a@test.dev","password":"<A real password>"}'
```
Expect 422/401 while counting and 429 once the limit is hit, and the correct password must not bypass the lockout.

**Fix pattern:** Laravel `RateLimiter::for('login', ...)` keyed on `email|ip` with `Limit::perMinute(5)->by(...)` and a second limiter on the IP; Next.js the same counters in the database or Redis, not in module memory (module memory resets on every cold start and is per instance).

#### AUTH-03 · Session cookies are httpOnly, Secure and SameSite · `Critical`

**What to check:** the browser cannot read the session token, cannot send it over plain HTTP, and does not send it cross-site.

**Verify:**
```bash
rg -n "httpOnly|secure|sameSite|SESSION_SECURE_COOKIE|SESSION_SAME_SITE" config next.config.* middleware.ts lib 2>/dev/null
curl -sI "$API/login" -X POST -H 'Content-Type: application/json' -d '{"email":"a@test.dev","password":"<real>"}' | rg -i "set-cookie"
```
Every `Set-Cookie` must show `HttpOnly`, `Secure`, `SameSite=Lax` or `Strict`, and a scoped `Path`.

**Fix pattern:** Laravel `config/session.php`: `'http_only' => true, 'secure' => true, 'same_site' => 'lax'`. Next.js: `cookies().set(name, value, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' })`. Bearer tokens in `localStorage` are not an acceptable substitute for a web session.

#### AUTH-04 · Logout revokes the session on the server · `High`

**What to check:** after logout the old token returns 401, from every device list the user removed, immediately. Deleting the cookie client-side is not logout.

**Verify:**
```bash
curl -s -o /dev/null -w "before: %{http_code}\n" "$API/me" -H "Authorization: Bearer $TOKEN_A"
curl -s -o /dev/null -X POST "$API/logout" -H "Authorization: Bearer $TOKEN_A"
curl -s -o /dev/null -w "after: %{http_code}\n" "$API/me" -H "Authorization: Bearer $TOKEN_A"   # expect 401
```
**Fix pattern:** Laravel Sanctum: `$request->user()->currentAccessToken()->delete()` (or `tokens()->delete()` for all devices), plus `Auth::logout()` and `session()->invalidate()` for session guards. Next.js: delete the session row, not just the cookie.

#### AUTH-05 · Session lifetime is bounded and tokens rotate · `Medium`

**What to check:** a stated lifetime, refresh that rotates the token, and re-authentication for sensitive actions (password change, email change, admin grant).

**Verify:** read the token TTL config; grep for refresh handling; try changing the password and confirm old sessions die.
```bash
rg -n "expires_at|expiration|maxAge|ttl|EXPIRE" config lib app | head -20
```
**Fix pattern:** short access token (≤ 60 min) + rotating refresh, or a 30-day session with rotation on privilege change. Password change revokes every other session.

#### AUTH-06 · Password reset is single-use, expiring and non-enumerating · `High`

**What to check:** the reset token is random, stored hashed, expires (≤ 60 min), works once, and the request endpoint answers the same whether or not the email exists.

**Verify:**
```bash
for e in exists@test.dev missing@test.dev; do
  curl -s -o /dev/null -w "$e %{http_code} %{time_total}\n" -X POST "$API/forgot-password" \
    -H 'Content-Type: application/json' -d "{\"email\":\"$e\"}"
done
# replay the same token twice: the second must fail
```
**Fix pattern:** Laravel's `Password::sendResetLink` with the default hashed token table; explicit generic response ("If that email exists, a link is on its way"); identical response time.

#### AUTH-07 · Registration cannot set privileged fields · `High`

**What to check:** the signup payload cannot choose `role`, `is_admin`, `plan`, `credits`, `verified_at`, `tenant_id`.

**Verify:**
```bash
rg -n "register|signup|create\(\\\$request|User::create" app routes | head
curl -s -X POST "$API/register" -H 'Content-Type: application/json' \
  -d '{"name":"t","email":"t1@test.dev","password":"Str0ng!pass","role":"admin","is_admin":true}' | jq
```
**Fix pattern:** `$request->validate([...])` with an explicit allow-list, then `User::create($validated)`; or `$request->safe()->only([...])`. Never `$request->all()`. On the model, `$fillable` lists user-editable fields only; `role` and `is_admin` are set by server code.

#### AUTH-08 · No default or demo accounts exist in production · `Critical`

**What to check:** seeders create demo users only in local/testing, and no shipped account has a known password.

**Verify:**
```bash
rg -n "password\s*=>\s*['\"]|Hash::make\(['\"]" database/seeders | head
rg -n "if \(app\(\)->environment\('local'\)\)|env\('APP_ENV'\)" database/seeders
```
**Fix pattern:** guard seeders by environment; the admin account is created by a command that requires a password typed at run time.

#### AUTH-09 · Email ownership is proven before the account is trusted · `Medium`

**What to check:** unverified accounts cannot do the things verification protects (posting, enrolling, receiving mail), and the verification link expires and is single-use.

**Verify:** register, then try the protected action before clicking the link; expect refusal with a clear message.

**Fix pattern:** signed, expiring verification link; a `verified` middleware on the actions that need it.

#### AUTH-10 · Admin accounts can use MFA · `Medium`

**What to check:** TOTP enrolment exists for admin/panel logins, with recovery codes, and cannot be skipped by calling the API directly.

**Verify:** enrol a test admin, then log in without the code and confirm the session is not issued.

**Fix pattern:** second factor checked server-side between password and session issue; store the secret encrypted; rate limit the code endpoint.

---

## Phase 4 — Authorization and ownership

This phase is where our real bugs live. Authentication says *someone* is here; authorization says *this person may touch this row*.

#### AUTHZ-01 · Every write takes the actor from the session, never from the payload · `Critical`

**What to check:** no create/update reads `user_id`, `student_id`, `owner_id`, `role`, `tenant_id` from the request body or query string.

**Verify:**
```bash
rg -n "request\(\)->(user_id|userId|owner_id|student_id|role|is_admin|tenant_id)" app
rg -n "\\\$request->(user_id|userId|owner_id|student_id|role|is_admin|tenant_id)" app
rg -n "req\.(body|query)\.(user_?[iI]d|owner_?[iI]d|role|isAdmin)" app lib --glob '!node_modules'
rg -n "body\.(user_?[iI]d|owner_?[iI]d|role|isAdmin)" app lib --glob '!node_modules'
```
**Fix pattern:** `$userId = $request->user()->id;` and nothing else. When a form legitimately posts an id (an order for a car), that id is a *reference*, not an identity: it must be validated and its ownership checked (AUTHZ-05).

#### AUTHZ-02 · Every object read and write checks ownership · `Critical`

**What to check:** fetching by id is always scoped to the actor. `Model::find($id)` in a controller is a red flag; `$request->user()->orders()->findOrFail($id)` is the pattern.

**Verify:**
```bash
rg -n "::find\(|::findOrFail\(|->find\(\\\$request|where\('id', \\\$request" app/Http/Controllers app/Actions 2>/dev/null
rg -n "findUnique|findFirst|findOne" app lib --glob '!node_modules' | head -20
```
Then prove it: as user B, request A's object id on every `show/update/delete` route. Expect 403 or 404, never 200.
```bash
for path in "orders/1" "lessons/1" "progress/1" "me/documents/1"; do
  printf '%s -> ' "$path"; curl -s -o /dev/null -w '%{http_code}\n' "$API/$path" -H "Authorization: Bearer $TOKEN_B"
done
```
**Fix pattern:** scope in the query (`auth()->user()->relation()->findOrFail($id)`), or a policy check after load (`$this->authorize('view', $order)`), and a global `Model::preventLazyLoading()` so a missed relation surfaces in tests.

#### AUTHZ-03 · Admin and role checks are server-side on every admin route · `Critical`

**What to check:** the admin surface is not protected by a hidden URL. Every admin route and action checks the role server-side; hiding a link is not a control.

**Verify:**
```bash
php artisan route:list --json | jq -r '.[] | select(.uri|test("admin|panel|manage")) | "\(.method) \(.uri) [\(.middleware|join(","))]"'
curl -s -o /dev/null -w "user-on-admin: %{http_code}\n" "$API/admin/users" -H "Authorization: Bearer $TOKEN_A"  # expect 403
rg -n "role|is_admin|can:" app/Http/Middleware app/Policies | head -20
```
**Fix pattern:** one `admin` middleware + policies per model; deny by default (`abort_unless($user->isAdmin(), 403)` at the top of the controller, or a route group).

#### AUTHZ-04 · Mass assignment cannot set protected fields · `High`

**What to check:** `$guarded = []` plus `$request->all()` is a privilege escalation waiting for a field to be added.

**Verify:**
```bash
rg -n "guarded\s*=\s*\[\]" app/Models
rg -n "\\\$fillable" -A6 app/Models | rg -n "role|admin|owner|user_id|tenant|credits|balance"
rg -n "->update\(\\\$request->all\(\)\)|->create\(\\\$request->all\(\)\)" app
```
**Fix pattern:** explicit `$fillable`, `$request->validated()` only, and `$request->safe()->except([...])` where needed.

#### AUTHZ-05 · Nested resources verify the parent relationship · `High`

**What to check:** `/courses/{course}/lessons/{lesson}` must prove the lesson belongs to the course, and the course is visible to the actor. Otherwise any lesson id works under any course id.

**Verify:**
```bash
# a lesson from course 2 requested under course 1 must 404
curl -s -o /dev/null -w "cross-parent: %{http_code}\n" "$API/courses/1/lessons/<id-from-course-2>" -H "Authorization: Bearer $TOKEN_A"
```
**Fix pattern:** scoped route model binding (`Route::scopeBindings()` in Laravel) or an explicit `abort_unless($lesson->course_id === $course->id, 404)`.

#### AUTHZ-06 · Responses do not leak other people's data by shape · `Medium`

**What to check:** serializers return only fields the actor may see; ids are not sequential where that enables enumeration; 404 vs 403 is used deliberately.

**Verify:**
```bash
rg -n "toArray|JsonResource|->all\(\)|select\('" app/Http/Resources app/Http/Controllers | head -20
curl -s "$API/users/2" -H "Authorization: Bearer $TOKEN_A" | jq 'keys'
```
**Fix pattern:** API Resources with explicit field lists; `Model::preventSilentlyDiscardingAttributes()`; 404 for objects the actor may not know exist, 403 for ones they can see but not touch.

#### AUTHZ-07 · A test proves user A cannot read or write user B's data · `Critical`

**What to check:** the ownership rule is enforced by a test, not by review. This test is the regression guard for every item above.

**Verify:**
```php
// tests/Feature/AuthorizationTest.php (Laravel/Pest)
it('forbids cross-user access on every user-owned route', function () {
    [$a, $b] = [User::factory()->create(), User::factory()->create()];
    $order = Order::factory()->for($b)->create();
    foreach (['get', 'put', 'patch', 'delete'] as $verb) {
        $this->actingAs($a)->{$verb}Json("/api/orders/{$order->id}")->assertStatus(404);
    }
});
```
```ts
// tests/authz.spec.ts (Next.js/Playwright)
for (const [method, path] of [['GET','/api/orders/1'],['PATCH','/api/orders/1'],['DELETE','/api/orders/1']] as const) {
  test(`${method} ${path} as another user is refused`, async ({ request }) => {
    const r = await request.fetch(path, { method, headers: { cookie: userBCookie } });
    expect([403, 404]).toContain(r.status());
  });
}
```
**Fix pattern:** one table-driven test per resource, run in CI on every push.

#### AUTHZ-08 · Jobs, exports and webhooks re-check authorization · `High`

**What to check:** a queued job does not trust ids passed to it; an export cannot be requested for someone else's tenant; a webhook verifies its signature before acting.

**Verify:**
```bash
rg -n "dispatch\(|Job::dispatch|queue" app | head -20
rg -n "signature|hmac|verify" app/Http/Controllers app/Http/Middleware | head
```
**Fix pattern:** pass the actor id, reload and re-authorize inside the job; verify `X-Hub-Signature-256` (or the provider's scheme) with a constant-time compare before parsing.

#### AUTHZ-09 · Client-side route guards are not the control · `Medium`

**What to check:** a hidden dashboard route, a client-side redirect or a disabled button is presentation. The server refuses regardless.

**Verify:** request the protected API or page directly with `curl` using a normal user's session; expect a refusal, not a rendered page.

**Fix pattern:** the guard lives in middleware and policies; the client guard only improves the experience.

## Phase 5 — Input handling, injection, XSS, SSRF

#### INPUT-01 · Every input is validated against a schema before it is used · `High`

**What to check:** body, query, params and headers are validated at the boundary; unknown fields are rejected rather than ignored; types are coerced once, at the edge.

**Verify:**
```bash
rg -n "\\\$request->(input|get|post|query)\(|request\(\)->" app/Http/Controllers | rg -v "user\(\)|validate|validated|safe\(\)" | head -20
rg -n "req\.(json|body|query|params)|searchParams\.get" app lib --glob '!node_modules' | head -20
```
For Next.js, check that each handler parses with Zod (or equivalent) before touching the database:
```bash
rg -L "z\.|schema\.parse|safeParse" app/api --glob 'route.ts'   # handlers with no schema at all
```
**Fix pattern:** Laravel `$data = $request->validate([...])` or a FormRequest; Next.js `const data = schema.parse(await req.json())` with `z.object({...}).strict()`. Return 422 with field errors, never 500.

#### INPUT-02 · No SQL is built by string concatenation · `Critical`

**What to check:** every query is parameterised. Raw fragments are allowed only with bound parameters and only for identifiers you control.

**Verify:**
```bash
rg -n "DB::raw|whereRaw|selectRaw|orderByRaw|havingRaw|statement\(" app
rg -n "\\\$query\s*\.?=\s*['\"].*\\\$\{|\.query\(\s*['\"\`].*\\\$\{" app lib --glob '!node_modules'
rg -n "execute\(\s*['\"\`].*\+|query\(\s*\`.*\\\$\{" app lib --glob '!node_modules'
```
**Fix pattern:** bindings everywhere: `->whereRaw('LOWER(email) = ?', [strtolower($email)])`. For sort columns, map a whitelist: `$sort = in_array($input, ['name','created_at'], true) ? $input : 'created_at';`.

#### INPUT-03 · Output is escaped; no raw HTML injection · `Critical`

**What to check:** React escapes by default; `dangerouslySetInnerHTML`, `innerHTML`, `v-html` and Blade `{!! !!}` bypass that and need a sanitizer and a reason.

**Verify:**
```bash
rg -n "dangerouslySetInnerHTML|innerHTML\s*=|insertAdjacentHTML|document\.write" app components lib --glob '!node_modules'
rg -n "\{!!" resources/views 2>/dev/null
```
Then a live test: submit `<img src=x onerror=alert(1)>` in every free-text field, reload the page that displays it, and confirm it renders as text.
```bash
curl -s -X POST "$API/posts" -H "Authorization: Bearer $TOKEN_A" -H 'Content-Type: application/json' \
  -d '{"title":"<img src=x onerror=alert(1)>","body":"<script>alert(1)</script>"}' | jq -r '.title'
```
**Fix pattern:** keep React's default escaping; where HTML is genuinely needed, sanitize server-side with an allow-list (DOMPurify on the server build, `HTMLPurifier` in PHP) and store the sanitized version.

#### INPUT-04 · Rich text and markdown are sanitized with an allow-list · `High`

**What to check:** user markdown is rendered with a parser that disables raw HTML, or sanitized after parsing; link protocols are restricted to `http`, `https`, `mailto`.

**Verify:**
```bash
rg -n "marked|markdown-it|remark|react-markdown|rehype" package.json
rg -n "rehype-raw|allowDangerousHtml|html:\s*true" app lib components --glob '!node_modules'
```
Test a payload with `<a href="javascript:alert(1)">x</a>` and an `<iframe>`; both must be stripped.

**Fix pattern:** `react-markdown` without `rehype-raw`, plus `rehype-sanitize` with a schema that allows only the tags you need.

#### INPUT-05 · Outbound requests cannot be aimed at internal hosts · `High`

**What to check:** any feature that fetches a URL the user supplies (import, preview, webhook test, image from URL) is restricted to public hosts, follows no redirects to private ranges, and has a timeout.

**Verify:**
```bash
rg -n "Http::get|Http::post|fetch\(|axios\.|file_get_contents\(" app lib --glob '!node_modules' | rg -i "url|link|src|href|webhook"
```
Probe with `http://169.254.169.254/latest/meta-data/` and `http://localhost:8000/` where the feature accepts a URL.

**Fix pattern:** resolve the host, reject private/link-local/loopback ranges, pin the resolved IP for the request, `allow_redirects=false`, 5 s timeout, and an allow-list of schemes.

#### INPUT-06 · No eval, shell, or unsafe deserialization of input · `Critical`

**What to check:** user input never reaches `eval`, `new Function`, `exec`, `shell_exec`, `system`, `unserialize`, or a template compiled at run time.

**Verify:**
```bash
rg -n "eval\(|new Function\(|child_process|exec\(|execSync\(|spawn\(" app lib --glob '!node_modules'
rg -n "shell_exec|exec\(|system\(|passthru|proc_open|popen|unserialize\(" app
```
**Fix pattern:** no dynamic code. For external binaries, pass arguments as an array (never a shell string) and validate each one.

#### INPUT-07 · Request size and shape are bounded · `Medium`

**What to check:** a JSON body limit, a nesting limit, an array-length limit and a query-parameter limit. Unbounded input is a cheap denial of service and a way to break the ORM.

**Verify:**
```bash
rg -n "post_max_size|client_max_body_size|bodyParser|sizeLimit|limit:" next.config.* php.ini config 2>/dev/null | head
curl -s -o /dev/null -w '%{http_code}\n' -X POST "$API/posts" -H 'Content-Type: application/json' \
  --data-binary @<(python3 -c 'print("{\"a\":\""+"x"*20000000+"\"}")')
```
Expect 413, not a timeout or an out-of-memory crash.

**Fix pattern:** proxy limit (`client_max_body_size 10m`), framework limit, and per-field `max:` rules.

#### INPUT-08 · Numbers, dates and enums are bounded and typed · `Medium`

**What to check:** a price cannot be negative or 1e12, a date cannot be year 9999, an enum cannot be a value the UI never sends, pagination is capped.

**Verify:**
```bash
rg -n "min:|max:|between:|in:" app/Http/Requests 2>/dev/null | head -20
curl -s -X POST "$API/orders" -H "Authorization: Bearer $TOKEN_A" -H 'Content-Type: application/json' \
  -d '{"car_id":1,"total":-500,"pickup":"9999-12-31"}' | jq -c '{status,body}'
```
**Fix pattern:** validate with explicit bounds and recompute money server-side from the referenced rows; never accept a total from the client.

---

## Phase 6 — File uploads and media

#### UPL-01 · The file type is proven by its content, not by its name · `Critical`

**What to check:** extension, client `Content-Type` and the filename are all attacker-controlled. The server sniffs the bytes and accepts a short list.

**Verify:**
```bash
rg -n "->file\(|->store\(|getClientOriginalExtension|mimes:|mimetypes:|move_uploaded_file" app
rg -n "type\s*===?\s*['\"]image|file\.type|accept=" app components lib --glob '!node_modules'
# upload a PHP file renamed to .jpg
printf '<?php system($_GET["c"]);' > /tmp/evil.jpg
curl -s -X POST "$API/uploads" -H "Authorization: Bearer $TOKEN_A" -F "file=@/tmp/evil.jpg" | jq -c .
```
**Fix pattern:** Laravel `'file' => ['required','file','mimes:jpg,jpeg,png,pdf','max:5120']` plus `finfo` verification; Next.js check the magic bytes and re-encode images. Reject anything not on the list.

#### UPL-02 · Uploaded files cannot execute and are served safely · `Critical`

**What to check:** uploads live outside the web root (or in object storage), are served with `Content-Type` from a safe map, `Content-Disposition: attachment` where appropriate, and `X-Content-Type-Options: nosniff`.

**Verify:**
```bash
rg -n "public_path|storage_path|public/storage|/uploads" app config routes
curl -sI "$WEB/uploads/test.svg" | rg -i "content-type|content-disposition|x-content-type-options"
```
A stored `.svg` or `.html` served inline from the app origin is a stored-XSS primitive.

**Fix pattern:** private disk + signed URLs, or a CDN on a separate origin; force `attachment` for anything not an image; never serve user files from the app's own origin.

#### UPL-03 · Stored filenames are generated, never trusted · `High`

**What to check:** the original name is metadata only. Storage keys are random; path traversal (`../../`) is impossible.

**Verify:**
```bash
rg -n "getClientOriginalName\(\)|originalname|file\.name" app lib --glob '!node_modules'
curl -s -X POST "$API/uploads" -H "Authorization: Bearer $TOKEN_A" -F 'file=@/tmp/a.png;filename=../../../../etc/passwd'
```
**Fix pattern:** `$name = Str::uuid() . '.' . $ext;` with the extension derived from the sniffed type; `basename()` on anything displayed.

#### UPL-04 · Size, count and rate limits are enforced server-side · `Medium`

**What to check:** per-file size, total per user, and requests per minute. The client-side check is a hint.

**Verify:** upload a 50 MB file and 20 files in a row; expect 413 and 429.

**Fix pattern:** framework max size + a quota column + the API rate limit from API-01.

#### UPL-05 · Images are re-encoded and metadata is stripped · `Low`

**What to check:** EXIF (including GPS) is removed, and a decompression bomb cannot exhaust memory.

**Verify:** upload a photo with GPS EXIF, download it, and run `exiftool` (or `identify -verbose`) on the result.

**Fix pattern:** re-encode through the image library with metadata dropped and a pixel cap.

---

## Phase 7 — Sessions, CSRF, CORS, redirects

#### WEB-01 · Cookie-authenticated writes require a CSRF token · `High`

**What to check:** if the session rides in a cookie, every POST/PUT/PATCH/DELETE needs a CSRF token or a `SameSite` policy that genuinely blocks the flow. Bearer-token APIs are exempt only if they never read the cookie.

**Verify:**
```bash
rg -n "VerifyCsrfToken|csrf|_token|XSRF" app config middleware.ts | head
curl -s -o /dev/null -w '%{http_code}\n' -X POST "$API/orders" -H "Cookie: session=$SESSION_A" -d '{}'   # expect 419/403
```
**Fix pattern:** keep Laravel's `VerifyCsrfToken` (add only true webhooks to `$except`); Next.js: a double-submit token or `SameSite=Strict` plus an `Origin` check on every mutation.

#### WEB-02 · CORS allows exact origins, never `*` with credentials · `High`

**What to check:** the allow-list is explicit, credentials are not combined with a wildcard, and preflight is not answered for unknown origins.

**Verify:**
```bash
rg -n "Access-Control-Allow-Origin|cors|allowedOrigins|origin:" config next.config.* middleware.ts app | head -20
curl -sI -X OPTIONS "$API/orders" -H "Origin: https://evil.example" -H "Access-Control-Request-Method: POST" | rg -i "access-control"
```
**Fix pattern:** `allowed_origins => [env('FRONTEND_URL')]` with `supports_credentials => true`; reflect only exact matches.

#### WEB-03 · State-changing actions are never GET · `Medium`

**What to check:** no `GET /delete/1`, no logout link that mutates by navigation, no email-unsubscribe-by-GET without a signed token.

**Verify:**
```bash
php artisan route:list --json | jq -r '.[] | select(.method|test("GET")) | select(.uri|test("delete|remove|logout|approve|publish|send")) | .uri'
```
**Fix pattern:** POST/DELETE with CSRF; signed URLs for one-click email actions.

#### WEB-04 · The session id is rotated at login and scoped tightly · `Medium`

**What to check:** session fixation is impossible (new id on login), the cookie is not shared across unrelated apps, and a role change does not inherit the old session silently.

**Verify:**
```bash
rg -n "session\(\)->regenerate|regenerate\(\)|session_id" app | head
curl -sI -X POST "$API/login" -d '{"email":"a@test.dev","password":"<real>"}' | rg -i set-cookie
```
**Fix pattern:** `$request->session()->regenerate()` on login and privilege change; `Path=/`, host-only cookie, no `Domain` shared with other subdomains.

#### WEB-05 · Redirect targets are validated against an allow-list · `High`

**What to check:** `?next=`, `?redirect=`, `?return=`, `?continue=` are the classic open-redirect vector, used in phishing and in OAuth token theft.

**Verify:**
```bash
rg -n "redirect\(|Redirect::to|router\.push|NextResponse.redirect|window\.location" app lib middleware.ts | rg -i "next|return|redirect|continue|url"
# probe
for p in '//evil.example' 'https://evil.example' '/\\evil.example' '%2f%2fevil.example'; do
  printf '%s -> ' "$p"; curl -s -o /dev/null -w '%{redirect_url}\n' "$WEB/login?next=$p"
done
```
**Fix pattern:** accept only relative paths starting with a single `/` (reject `//` and `/\`), or an exact allow-list of full URLs; resolve with `new URL(target, origin)` and compare `origin`.

#### WEB-06 · Host and proxy headers are trusted deliberately · `Medium`

**What to check:** `X-Forwarded-*` is only honoured from the proxy, `APP_URL` is fixed, and the app cannot be made to generate links to an attacker host.

**Verify:**
```bash
rg -n "TrustProxies|trust proxy|X-Forwarded-Host|APP_URL" app config next.config.* | head
curl -sI "$WEB/" -H "X-Forwarded-Host: evil.example" | rg -i "location|link"
```
**Fix pattern:** Laravel `TrustProxies` with explicit proxy IPs/CIDRs; Next.js: derive absolute URLs from a configured base, never from the request host.

---

## Phase 8 — Transport and headers

#### HDR-01 · Every response carries the security header set · `Medium`

**What to check:** the headers are set once, for HTML and for API responses, including errors and 404s.

**Verify:**
```bash
for p in / /login /api/me /does-not-exist; do
  echo "== $p"; curl -sI "$WEB$p" | rg -i "content-security-policy|strict-transport-security|x-content-type-options|referrer-policy|permissions-policy|x-frame-options|frame-ancestors"
done
```
Required: `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and frame protection (CSP `frame-ancestors` or `X-Frame-Options`).

**Fix pattern:** one place. Laravel: a `SecurityHeaders` middleware in the global stack. Next.js: `headers()` in `next.config.ts` (plus the proxy for anything it does not cover). Verify on the deployed URL, not only locally.

#### HDR-02 · CSP has no `unsafe-inline`/`unsafe-eval` and no wildcard sources · `High`

**What to check:** script sources are the app's own origin and named third parties; `unsafe-eval` is absent; `unsafe-inline` is absent or replaced by a nonce/hash; `object-src 'none'`; `base-uri 'self'`.

**Verify:**
```bash
curl -sI "$WEB/" | rg -i "content-security-policy"
rg -n "Content-Security-Policy|script-src" app config middleware.ts next.config.* | head
```
**Fix pattern:** start in report-only, fix violations, then enforce. Next.js supports a nonce through `middleware.ts`; Next's inline bootstrap scripts need the nonce or a hash.

#### HDR-03 · HSTS is long and HTTPS is enforced · `Medium`

**What to check:** `max-age` at least one year, `includeSubDomains`, and an HTTP→HTTPS redirect before anything else.

**Verify:**
```bash
curl -sI "http://$HOST/" | rg -i "location|strict-transport"
curl -sI "https://$HOST/" | rg -i "strict-transport-security"
```
**Fix pattern:** `Strict-Transport-Security: max-age=31536000; includeSubDomains` at the proxy, plus a permanent redirect. Add `preload` only once every subdomain is HTTPS.

#### HDR-04 · The app cannot be framed or sniffed · `Medium`

**What to check:** clickjacking protection on every page that has a control, including the admin panel.

**Verify:** `curl -sI` for `frame-ancestors`/`X-Frame-Options`; then a test page with an iframe pointing at the app and confirm it is refused.

**Fix pattern:** `frame-ancestors 'none'` (or `'self'`), `X-Content-Type-Options: nosniff`.

#### HDR-05 · Referrer and feature policies are set · `Low`

**What to check:** tokens in URLs do not leak through `Referer`, and camera/microphone/geolocation are denied unless used.

**Verify:** `curl -sI` for `Referrer-Policy: strict-origin-when-cross-origin` (or `no-referrer`) and `Permissions-Policy`.

**Fix pattern:** both headers at the same place as HDR-01.

#### HDR-06 · Error responses reveal nothing about the stack · `Medium`

**What to check:** 404 and 500 bodies carry a message and a request id, not a framework name, version, SQL, or a file path.

**Verify:**
```bash
curl -s "$WEB/does-not-exist" | rg -i "next|laravel|php|sqlstate|vendor/|at "
curl -s "$API/does-not-exist" | head -c 300
curl -sI "$WEB/" | rg -i "^server:|^x-powered-by"
```
**Fix pattern:** a single JSON error shape; remove `X-Powered-By`; custom 404/500 pages.

---

## Phase 9 — Frontend and UI integrity

A broken screen is a security problem when it hides a state the user must see (a failed payment, an unsigned consent, a missing permission).

#### UI-01 · Every route renders all four states · `High`

**What to check:** for each route: with data, empty, loading, and error. None of them may be blank, and the error state must say what failed and offer a retry.

**Verify:**
```bash
# Playwright: crawl every route and fail on a blank main or a console error
cat > tests/smoke.spec.ts <<'TS'
import { test, expect } from '@playwright/test';
const routes = ['/', '/about', '/projects', '/posts', '/dashboard', '/login'];
for (const r of routes) test(`renders ${r}`, async ({ page }) => {
  const errors: string[] = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(r, { waitUntil: 'networkidle' });
  const text = (await page.locator('main, #main, body').first().innerText()).trim();
  expect(text.length, `blank screen at ${r}`).toBeGreaterThan(40);
  expect(errors, `console errors at ${r}`).toEqual([]);
});
TS
npx playwright test tests/smoke.spec.ts
```
**Fix pattern:** a route-level `error.tsx` / error boundary, a skeleton for loading, an explicit empty state with the next action, and no `return null` on an unknown branch.

#### UI-02 · Unknown or empty data cannot produce a blank screen · `High`

**What to check:** the components that switch on a type (`question.type`, `status`, `role`) have a default branch; empty lists render an empty state; a missing field renders a dash, not a crash.

**Verify:**
```bash
rg -n "switch \(|case '|type ===" app components --glob '!node_modules' | head -40
rg -n "return null|return <></>|&& \(" app components --glob '!node_modules' | head -30
```
Then test the branch: seed one record with an unknown type and load the page.

**Fix pattern:** exhaustive switches with a `default` that renders a visible fallback ("This question type is not supported yet"), and a top-level error boundary that shows a message with a request id.

#### UI-03 · Every control is keyboard reachable with a visible focus ring · `Medium`

**What to check:** `div` with `onClick` is not a button; focus is visible on dark and light; a dialog traps focus and returns it.

**Verify:**
```bash
rg -n "<div[^>]*onClick|<span[^>]*onClick" app components --glob '!node_modules'
rg -n "outline:\s*none|outline-none|focus:outline-hidden" app components --glob '!node_modules'
```
Tab through the main flow with the keyboard and confirm the focus is always visible.

**Fix pattern:** real `<button>`/`<a>`; `focus-visible:ring-2` instead of removing outlines; dialogs with a focus trap and `Esc`.

#### UI-04 · Every CSS class resolves to a real rule · `Medium`

**What to check:** a class name that matches nothing renders unstyled silently. This shipped in quran2: six classes that did not exist. Two flavours: CSS modules and Tailwind.

**Verify:**
```bash
# CSS modules: every styles.x must exist in the module file
node - <<'NODE'
const fs=require('fs'),path=require('path');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{
  if(/node_modules|\.next|\.git/.test(e.name))return[];
  const p=path.join(d,e.name); return e.isDirectory()?walk(p):[p];
});
let bad=0;
for(const f of walk('.').filter(f=>/\.(tsx|jsx|ts|js)$/.test(f))){
  const src=fs.readFileSync(f,'utf8');
  const used=[...src.matchAll(/styles\.([A-Za-z0-9_]+)/g)].map(m=>m[1]);
  if(!used.length) continue;
  const mod=f.replace(/\.(tsx|jsx|ts|js)$/,'.module.css');
  const css=fs.existsSync(mod)?fs.readFileSync(mod,'utf8'):'';
  for(const c of new Set(used)) if(!css.includes('.'+c)){ console.log('MISSING',c,'in',f); bad++; }
}
console.log(bad?`${bad} missing class references`:'css modules OK');
NODE

# Tailwind: every token used in className must exist in the built CSS
npm run build >/dev/null
node - <<'NODE'
const fs=require('fs'),path=require('path');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{
  if(/node_modules|\.next|\.git|dist/.test(e.name))return[];
  const p=path.join(d,e.name); return e.isDirectory()?walk(p):[p];
});
const tokens=new Set();
for(const f of walk('.').filter(f=>/\.(tsx|jsx|ts|js)$/.test(f))){
  const src=fs.readFileSync(f,'utf8');
  for(const m of src.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{"([^"]*)"\})/g)){
    (m[1]||m[2]||m[3]||'').split(/\s+/).filter(t=>t&&!t.includes('${')).forEach(t=>tokens.add(t));
  }
}
const dir='.next/static/css';
const css=fs.existsSync(dir)?fs.readdirSync(dir).map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join(''):'';
const missing=[...tokens].filter(t=>!css.includes('.'+t.replace(/([^a-zA-Z0-9_-])/g,'\\$1')));
console.log(missing.length?`MISSING: ${missing.join(' ')}`:'tailwind classes OK');
NODE
```
Also check for CSS variables used but never defined:
```bash
rg -o --no-filename "var\(--[a-zA-Z0-9-]+" -r '' app components | sort -u > /tmp/used-vars
rg -o --no-filename -- "--[a-zA-Z0-9-]+:" app/globals.css styles | sort -u > /tmp/defined-vars
comm -23 <(sed 's/^var(//' /tmp/used-vars | sed 's/^/--/') /tmp/defined-vars
```
**Fix pattern:** fix the name or delete the class; keep both scripts in CI so a typo fails the build instead of shipping an unstyled button.

#### UI-05 · Layout holds at 320, 390, 768 and 1280 · `Medium`

**What to check:** no horizontal scroll on the page body, no clipped text, no control smaller than 44px, nothing overlapping.

**Verify:**
```ts
// tests/layout.spec.ts
for (const w of [320, 390, 768, 1280]) test(`no overflow at ${w}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: 800 });
  for (const r of ['/', '/projects', '/dashboard']) {
    await page.goto(r);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${r} overflows at ${w}`).toBeLessThanOrEqual(1);
  }
});
```
**Fix pattern:** fix the offender (`min-width: 0` on flex children, `overflow-wrap: anywhere` on long strings, a table that stacks).

#### UI-06 · Timers, listeners and observers are cleaned up · `Medium`

**What to check:** every `setInterval`/`setTimeout`/`addEventListener`/`IntersectionObserver`/`ResizeObserver` has a matching teardown in the same effect. A leak keeps firing after unmount, on stale state.

**Verify:**
```bash
# every file that adds one must also remove one
for f in $(rg -l "setInterval\(" app components lib --glob '!node_modules'); do rg -q "clearInterval\(" "$f" || echo "no clearInterval: $f"; done
for f in $(rg -l "addEventListener\(" app components lib --glob '!node_modules'); do rg -q "removeEventListener\(" "$f" || echo "no removeEventListener: $f"; done
for f in $(rg -l "new (IntersectionObserver|ResizeObserver)" app components lib --glob '!node_modules'); do rg -q "\.disconnect\(\)" "$f" || echo "no disconnect: $f"; done
```
Then a runtime check: navigate away and back five times and assert no console warnings and no growing listener count.

**Fix pattern:**
```tsx
useEffect(() => { const id = setInterval(tick, 1000); return () => clearInterval(id); }, [tick]);
```
and for handlers, `useEffect` with `[]` cleanup, never `window.onresize = ...`.

#### UI-07 · The theme is applied before the first paint · `Low`

**What to check:** a dark-mode user must not see a white flash. The class or `color-scheme` has to be set before hydration.

**Verify:**
```bash
rg -n "next-themes|ThemeProvider|data-theme|classList.add\('dark'\)|color-scheme" app layout.tsx 2>/dev/null
# visual check: dark preference, screenshot at first commit
cat > /tmp/dark.spec.ts <<'TS'
test('no light flash in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/', { waitUntil: 'commit' });
  const bg = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  expect(bg).not.toMatch(/255,\s*255,\s*255/);
});
TS
```
**Fix pattern:** a blocking inline script in `<head>` that sets `data-theme` from storage before the body renders, `suppressHydrationWarning` on `<html>`, and `color-scheme: dark` in CSS.

#### UI-08 · Media cannot break the page or leak requests · `Low`

**What to check:** images have dimensions (no layout shift), remote images go through the configured allow-list, no hotlinked third-party assets that can change under you.

**Verify:**
```bash
rg -n "images:\s*{|remotePatterns|domains:" next.config.*
rg -n "<img(?![^>]*width)" app components --glob '!node_modules' | head
rg -n "https://[^\"']+\.(png|jpg|jpeg|svg|webp)" app components --glob '!node_modules' | head
```
**Fix pattern:** `next/image` with explicit sizes, a short `remotePatterns` list, local assets for anything critical.

#### UI-09 · Server validation errors are shown, not swallowed · `Medium`

**What to check:** a rejected form tells the user which field failed and why; a 500 shows a retry, not a spinner forever.

**Verify:** submit an invalid payload through the UI and read the screen; then kill the API and reload.

**Fix pattern:** map 422 field errors onto inputs; a global error toast for 5xx with a request id; never `catch {}`.

#### UI-10 · Destructive actions confirm, and the server still checks · `Medium`

**What to check:** delete/approve/pay buttons have a confirmation with the object named, and the server re-checks the permission and the object state.

**Verify:** click delete on a record, cancel, confirm it survived; then confirm and check the redirect and the audit trail.

**Fix pattern:** a dialog naming the object, an idempotent delete endpoint, an audit row per destructive action.

## Phase 10 — API abuse, limits, enumeration

#### API-01 · Every endpoint has a rate limit, expensive ones tighter · `High`

**What to check:** a global default limit exists, auth endpoints are stricter, and expensive endpoints (search, export, AI calls, email send) have their own budget. The counter is shared across instances (database or Redis), not in process memory.

**Verify:**
```bash
rg -n "RateLimiter::for|throttle|rateLimit" app routes middleware.ts lib | head -20
# burst test against a normal endpoint
for i in $(seq 1 80); do curl -s -o /dev/null -w "%{http_code} " "$API/lessons?page=1" -H "Authorization: Bearer $TOKEN_A"; done; echo
```
Expect a 429 before 80 requests, with `Retry-After`.

**Fix pattern:** Laravel `RouteServiceProvider` default `throttle:60,1` plus named limiters; Next.js a small helper `await limit(ip, 'login', 5, 60)` backed by Redis/DB, returning 429 with headers.

#### API-02 · Listings are paginated with a hard cap · `Medium`

**What to check:** no endpoint returns the whole table; `per_page` is capped; sorting and filtering are indexed.

**Verify:**
```bash
curl -s "$API/lessons?per_page=100000" -H "Authorization: Bearer $TOKEN_A" | jq 'if type=="array" then length else .data|length end'
rg -n "paginate\(|limit\(|take\(" app/Http/Controllers | head
```
**Fix pattern:** `->paginate(min((int)$request->per_page ?: 20, 100))`; a cursor for large tables.

#### API-03 · Responses do not confirm what the attacker is guessing · `Medium`

**What to check:** login, forgot-password, registration, invite and username checks answer identically for existing and missing accounts, and take similar time.

**Verify:**
```bash
for e in real@test.dev fake@test.dev; do
  curl -s -o /dev/null -w "$e %{http_code} %{time_total}\n" -X POST "$API/forgot-password" \
    -H 'Content-Type: application/json' -d "{\"email\":\"$e\"}"
done
```
**Fix pattern:** one generic message, constant-time compare, and do the same work either way (queue the email).

#### API-04 · Methods, content types and body shapes are enforced · `Low`

**What to check:** an endpoint that expects JSON rejects form data; `PUT` on a collection is a 405; `Content-Type` mismatch is a 415, not a silent parse of `null`.

**Verify:**
```bash
curl -s -o /dev/null -w '%{http_code}\n' -X PUT "$API/orders" -d '{}'                       # expect 405
curl -s -o /dev/null -w '%{http_code}\n' -X POST "$API/orders" -H 'Content-Type: text/plain' -d 'x'  # expect 415/422
```
**Fix pattern:** explicit route verbs, `Accept`/`Content-Type` validation, strict JSON parsing.

#### API-05 · Responses are bounded in size and depth · `Low`

**What to check:** nested includes are capped, no endpoint serializes a whole relation graph, and a request cannot ask for `include=*`.

**Verify:**
```bash
curl -s "$API/orders?include=items.product.seller.reviews" -H "Authorization: Bearer $TOKEN_A" | wc -c
```
**Fix pattern:** an allow-list of includes; `Model::preventLazyLoading()` in non-production so accidental N+1 shows up in tests.

#### API-06 · Writes are idempotent or replay-safe · `Medium`

**What to check:** a double-submitted form or a retried request does not create two orders, two bookings, or two charges. Money paths need an idempotency key.

**Verify:**
```bash
for i in 1 2; do curl -s -X POST "$API/orders" -H "Authorization: Bearer $TOKEN_A" -H 'Content-Type: application/json' \
  -H "Idempotency-Key: test-$RANDOM" -d '{"car_id":1}' | jq -r '.id'; done
```
Fire the same key twice: the second must return the first result, not a new row.

**Fix pattern:** a unique constraint on the natural key (user + car + window), or an idempotency table keyed on the header with the stored response.

---

## Phase 11 — Dependencies and supply chain

#### DEP-01 · No known-vulnerable dependency, direct or transitive · `High`

**What to check:** both ecosystems audited on every build, with a fail threshold, and a documented triage for what cannot be upgraded yet.

**Verify:**
```bash
composer audit --format=json | jq -r '.advisories | to_entries[] | .value[] | "\(.packageName) \(.affectedVersions) \(.title) [\(.severity // "?")]"'
npm audit --omit=dev --audit-level=high
npm audit --json | jq '.vulnerabilities | to_entries[] | select(.value.severity=="critical" or .value.severity=="high") | "\(.key) \(.value.severity) \(.value.via[0].title // .value.via[0])"'
```
**Fix pattern:** upgrade or override the transitive version; when no fix exists, record the exposure and the compensating control in `docs/SECURITY-FINDINGS.md` with a review date.

#### DEP-02 · The lockfile is committed and CI installs from it · `Medium`

**What to check:** `package-lock.json` / `composer.lock` are in the repo, CI uses `npm ci` / `composer install` (no update), and the lockfile is not in `.gitignore`.

**Verify:**
```bash
git ls-files | rg "package-lock\.json|composer\.lock|pnpm-lock|yarn\.lock"
rg -n "npm ci|composer install|npm install|composer update" .github/workflows Dockerfile* 2>/dev/null
```
**Fix pattern:** commit both lockfiles; `npm ci` everywhere.

#### DEP-03 · No unpinned or suspicious sources · `High`

**What to check:** no dependency installed from a git URL, a tarball, a `file:` path, or a package whose install script downloads and runs code; no dependency confusable with a popular name.

**Verify:**
```bash
rg -n '"(git\+|https?://|file:)' package.json composer.json
jq -r '.packages | to_entries[] | select(.value.dist.type!="zip" or (.value.source.url // "" | test("github.com")|not)) | .key' composer.lock 2>/dev/null | head
npm ls --all --json 2>/dev/null | jq -r '..|.resolved?//empty' | rg -v "registry.npmjs.org" | head
rg -n "postinstall|preinstall" package.json
```
**Fix pattern:** registry packages at pinned versions; review any package with an install script before adding it.

#### DEP-04 · Abandoned packages are known and scheduled out · `Low`

**What to check:** direct dependencies with no release in two years are listed, with a replacement plan.

**Verify:**
```bash
npm outdated --json | jq -r 'to_entries[] | "\(.key) \(.value.current) -> \(.value.latest)"'
composer outdated --direct --format=json | jq -r '."installed"[]? | "\(.name) \(.version) -> \(.latest)"'
```
**Fix pattern:** replace or vendor; do not leave an unmaintained auth or crypto library in the tree.

#### DEP-05 · The runtime and framework are on a supported line · `Medium`

**What to check:** PHP and Laravel, Node and Next.js are on versions still receiving security fixes; the version is pinned in the image.

**Verify:**
```bash
php -v | head -1; php artisan --version
node -v; jq -r '.dependencies.next, .dependencies.react' package.json
rg -n "^FROM" Dockerfile* 2>/dev/null
```
**Fix pattern:** pin a supported minor (`php:8.3-fpm`, `node:22-alpine`), upgrade on a schedule, not only when something breaks.

#### DEP-06 · A new dependency needs a reason and a review · `Low`

**What to check:** the project has a short rule: prefer the framework, then a maintained package, and every addition is one line in `docs/audit/dependencies.md` with why.

**Verify:** diff `package.json` / `composer.json` against the last release and check each new name against its download count, last publish and open advisories.

**Fix pattern:** a PR template line: "New dependency: name, purpose, alternative considered, advisories checked."

---

## Phase 12 — Deployment and operations

#### OPS-01 · TLS everywhere, no mixed content · `High`

**What to check:** the app, the API and every asset load over HTTPS; no `http://` in code or data; the certificate is valid and auto-renewing.

**Verify:**
```bash
rg -n "http://" app components lib src config --glob '!node_modules' | rg -v "localhost|127\.0\.0\.1|schema"
curl -sI "http://$HOST/" | rg -i "location"
curl -s "$WEB/" | rg -o 'src="http://[^"]+' | head
```
**Fix pattern:** redirect at the edge, relative URLs in code, `upgrade-insecure-requests` in CSP as a safety net.

#### OPS-02 · Environments are separate and production data stays in production · `Medium`

**What to check:** distinct credentials per environment, no production dump in local or staging, no shared storage bucket between them.

**Verify:** compare the `.env` keys of each environment (names, not values); confirm the DB host and storage bucket differ; confirm no `db:seed` against production.

**Fix pattern:** one env file per environment held outside the repo; a staging dataset that is generated, not copied.

#### OPS-03 · Backups exist and a restore has been tested · `High`

**What to check:** a scheduled backup of the database and user files, off the same host, with a restore that was actually performed and timed.

**Verify:**
```bash
# list the newest backup and prove it opens
ls -lt /backups 2>/dev/null | head
pg_dump --version >/dev/null && echo "dump tool present"
# restore into a scratch database and count a table
```
**Fix pattern:** nightly dump + retention, monthly restore drill written into `docs/audit/backups.md` with the date and duration.

#### OPS-04 · The app runs with least privilege · `Medium`

**What to check:** the DB user owns only its schema (no `GRANT ALL` on `*.*`), the app does not run as root, storage permissions are 0755/0644 with 0600 on secrets.

**Verify:**
```bash
mysql -e "SHOW GRANTS FOR CURRENT_USER();" 2>/dev/null || psql -c '\du' 2>/dev/null
rg -n "^USER|chmod|chown" Dockerfile* entrypoint* 2>/dev/null
```
**Fix pattern:** a dedicated DB user, a non-root container user, secrets mounted read-only.

#### OPS-05 · No debug tooling is reachable in production · `High`

**What to check:** Telescope, Debugbar, `/phpinfo`, `/graphql` playground, Next.js dev routes and source maps for private code are off or gated.

**Verify:**
```bash
for p in /telescope /_debugbar /phpinfo.php /graphql /_next/static/chunks; do
  printf '%s ' "$p"; curl -s -o /dev/null -w '%{http_code}\n' "$WEB$p"
done
rg -n "TELESCOPE_ENABLED|APP_DEBUG|productionBrowserSourceMaps|debug:" config next.config.* .env.example
```
**Fix pattern:** `TELESCOPE_ENABLED=false`, `APP_DEBUG=false`, `productionBrowserSourceMaps: false`; keep the panel behind auth if it must exist.

#### OPS-06 · Queues and scheduled jobs fail safely · `Medium`

**What to check:** timeouts, retry limits, a dead-letter path, and a worker that restarts. A job that hangs holds a connection forever.

**Verify:**
```bash
rg -n "retry_after|timeout|tries|failed" config/queue.php app/Jobs | head
rg -n "schedule\(|cron" app/Console routes 2>/dev/null | head
```
**Fix pattern:** `--tries=3 --timeout=60`, `failed_jobs` monitored, idempotent job bodies.

#### OPS-07 · Deploys are reproducible and reversible · `Medium`

**What to check:** the same commit produces the same build, migrations are forward-only and reviewed, and there is a documented rollback.

**Verify:** deploy the current commit to staging from a clean checkout; run `php artisan migrate --pretend` and read it; confirm the previous image tag is still available.

**Fix pattern:** immutable images tagged by commit, migrations that never drop a column in the same release that stops using it, a rollback line in the runbook.

#### OPS-08 · Third-party integrations fail closed · `Medium`

**What to check:** payment and email webhooks verify signatures and reject unsigned requests; an integration outage blocks the action rather than marking it paid or sent.

**Verify:**
```bash
curl -s -o /dev/null -w '%{http_code}\n' -X POST "$API/webhooks/payment" -H 'Content-Type: application/json' -d '{"status":"paid"}'
```
Expect 400/401, not 200.

**Fix pattern:** signature check first, then idempotent state transition; a reconciliation job that compares with the provider.

---

## Phase 13 — Logging, monitoring, incident readiness

#### LOG-01 · Auth and authorization failures are logged with actor, action, target · `Medium`

**What to check:** failed logins, lockouts, 403s and rejected uploads produce a structured line you can search by user id, IP and route.

**Verify:**
```bash
rg -n "Log::(warning|notice|info)" app/Http/Middleware app/Exceptions | head
# trigger a 403 and read the log
curl -s -o /dev/null "$API/admin/users" -H "Authorization: Bearer $TOKEN_A"; tail -5 storage/logs/laravel.log
```
**Fix pattern:** one log line per denial: `event, user_id, ip, route, target_id, reason`. No body, no token.

#### LOG-02 · No personal data or secrets in logs, and retention is defined · `Medium`

**What to check:** emails, phones, tokens and request bodies stay out of logs; the retention window is stated and enforced.

**Verify:**
```bash
rg -n "Log::(info|debug)\(.*(email|phone|token|password|authorization)" -i app | head
rg -n "daily|days|LOG_MAX_FILES|retention" config/logging.php
```
**Fix pattern:** log ids, not values; `LOG_CHANNEL=daily`, `LOG_DAILY_DAYS=14`.

#### LOG-03 · Alerts fire on the signals that matter · `Low`

**What to check:** an alert exists for a 5xx spike, a 401/403 spike, a 429 spike, a failed queue and a failed backup.

**Verify:** read the monitoring config (or the hosting panel) and list the rules in `docs/audit/monitoring.md`.

**Fix pattern:** five rules, one channel, a named owner.

#### LOG-04 · Destructive and admin actions leave an audit trail · `Medium`

**What to check:** delete, role change, refund, impersonation and settings change write an immutable row with actor, before and after.

**Verify:**
```bash
rg -n "audit|activity_log|spatie/activitylog" app composer.json | head
```
Perform a delete and confirm the row exists with the actor and the object id.

**Fix pattern:** one `audit_log` table, written in a model observer, never editable from the UI.

---

## Phase 14 — The verification suite

The standard is only real if CI runs it. One workflow per repo, five jobs, all blocking.

```yaml
# .github/workflows/security.yml
name: security
on: [push, pull_request]
jobs:
  deps:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: composer install --no-interaction --prefer-dist && composer audit
        if: hashFiles('composer.json') != ''
      - run: npm ci && npm audit --omit=dev --audit-level=high
        if: hashFiles('package.json') != ''

  secrets:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: |
          ! git ls-files | grep -E '\.env$|\.pem$|\.key$'
          ! grep -rInE 'sk_live_|AKIA[0-9A-Z]{16}|BEGIN [A-Z ]*PRIVATE KEY' --exclude-dir=node_modules --exclude-dir=.git .

  authz:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: composer install --no-interaction && php artisan test --filter=Authorization
        if: hashFiles('composer.json') != ''
      - run: npm ci && npx playwright test tests/authz.spec.ts
        if: hashFiles('package.json') != ''

  ui:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npx playwright install --with-deps chromium && npm run build
      - run: npx playwright test tests/smoke.spec.ts tests/layout.spec.ts
      - run: node scripts/check-classes.mjs

  headers:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: |
          npm ci && npm run build && (npm start &) && sleep 8
          for p in / /login /does-not-exist; do
            curl -sI "http://localhost:3000$p" > /tmp/h.txt
            grep -qi 'x-content-type-options: nosniff' /tmp/h.txt
            grep -qi 'content-security-policy' /tmp/h.txt
            grep -qi 'referrer-policy' /tmp/h.txt
          done
```

The two scripts the jobs call live in the repo: `scripts/check-classes.mjs` (UI-04) and the Playwright specs (UI-01, UI-05, AUTHZ-07).

---

## Phase 15 — Sign-off

Fill this in per project. It goes in `docs/SECURITY-REPORT.md` with the evidence directory beside it.

| | |
| --- | --- |
| Project / repo | |
| Commit audited | |
| Date | |
| Auditor | |
| Items PASS / FAIL / N/A | |
| Critical open | must be 0 |
| High open | must be 0 |
| Medium open | listed with an owner and a date |
| Test that proves the fix, per FAIL | |
| Re-run after fixes | date |

**Findings log format** (`docs/SECURITY-FINDINGS.md`):

```
### [SEVERITY] ITEM-ID — one line title
- Where: route / file:line
- Repro: the exact command or steps
- Impact: what an attacker gets
- Fix: commit sha
- Test: file::test name that fails without the fix
```

**Minimum before any delivery, even a small change:** AUTHZ-01, AUTHZ-02, AUTHZ-07, SEC-01, SEC-02, AUTH-03, AUTH-04, WEB-05, UPL-01, HDR-01, UI-01, DEP-01.

---

*One standard, four projects, and every project after them. If an item turns out to be wrong or missing, edit this file and bump the version; the repos carry the same copy.*
